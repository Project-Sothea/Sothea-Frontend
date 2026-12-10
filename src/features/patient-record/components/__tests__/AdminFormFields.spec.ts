// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick, type App } from 'vue'
import AdminFormFields from '../AdminFormFields.vue'
import { useAdminForm } from '../../composables/useAdminForm'

let app: App
afterEach(() => {
  app?.unmount()
  document.body.innerHTML = ''
})

async function flush() {
  for (let i = 0; i < 5; i++) await nextTick()
}

async function openLmp(dateOfBirth?: Date | string) {
  const form = useAdminForm()
  const root = document.createElement('div')
  document.body.append(root)
  app = createApp(AdminFormFields, {
    form, dateOfBirth, gender: 'F', maxDate: '2026-12-10'
  })
  app.mount(root)
  await flush()
  const input = document.querySelector<HTMLInputElement>('#admin-last-menstrual-period')!
  input.click()
  await vi.waitFor(() => expect(document.querySelector('[role="group"]')).not.toBeNull())
  const ageButton = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="group"] button'))
    .find(button => button.textContent?.trim() === 'By Age')!
  return { form, input, ageButton }
}

async function applyAge(age: string) {
  const input = document.querySelector<HTMLInputElement>('input[type="number"]')!
  input.value = age
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await flush()
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await flush()
}

describe('last menstrual period by age', () => {
  it.each([
    ['2000-06-15', '25', '15/06/2025'],
    ['2000-02-29', '25', '28/02/2025']
  ])('adds age to DOB %s and displays the calculated date', async (dob, age, expected) => {
    const { input, ageButton, form } = await openLmp(dob)
    ageButton.click()
    await flush()
    await applyAge(age)
    expect(input.value).toBe(expected)
    expect(form.lastMenstrualPeriod.value).not.toBeNull()
    expect(input.getAttribute('aria-expanded')).toBe('false')
  })

  it('disables By Age when DOB is missing', async () => {
    const { ageButton } = await openLmp()
    expect(ageButton.disabled).toBe(true)
  })

  it('rejects a future date and fractional ages without changing LMP', async () => {
    const { ageButton, form } = await openLmp(new Date(2000, 5, 15))
    ageButton.click()
    await flush()
    for (const age of ['30', '2.5', '-1', '']) {
      await applyAge(age)
      expect(form.lastMenstrualPeriod.value).toBeNull()
      expect(document.querySelector('[role="alert"]')).not.toBeNull()
    }
  })
})
