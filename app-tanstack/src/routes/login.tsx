import { createFileRoute, useHydrated } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { useState, type SubmitEvent } from 'react'

export const Route = createFileRoute('/login')({
  component: Login,
})

const loginFn = createServerFn({ method: 'POST' })
  .validator((formData: FormData) => {
    if (!(formData instanceof FormData)) throw new Error('Expected form data')
    return formData
  })
  .handler(async ({ data }) => {
    const username = data.get('username')
    const password = data.get('password')

    // Simulate a slow login without creating a session.
    await new Promise((resolve) => setTimeout(resolve, 2000))

    if (username === 'user' && password === 'user') {
      return { user: { userId: 1 }, error: '' }
    }
    return { user: null, error: 'Invalid username or password' }
  })

type LoginResult = {
  user: { userId: number } | null
  error: string
}

function Login() {
  const login = useServerFn(loginFn)
  const hydrated = useHydrated()
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<LoginResult | null>(null)
  const disabled = !hydrated || pending

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    setPending(true)
    setResult(null)

    try {
      const response = await login({ data: formData })
      setResult(response)
      if (response.user) form.reset()
    } catch {
      setResult({ user: null, error: 'Could not log in. Please try again.' })
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <h1>Login</h1>
      <p>
        For this demo, use <strong>user</strong> for both fields.
      </p>
      <form method="post" onSubmit={handleSubmit} className="login">
        <label>
          Username
          <input name="username" type="text" autoComplete="off" disabled={disabled} required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="off" disabled={disabled} required />
        </label>
        <button type="submit" disabled={disabled}>
          {pending ? 'Logging in…' : 'Login'}
        </button>
        {result?.error && <div role="alert">{result.error}</div>}
        {result?.user && <output>{JSON.stringify(result.user)}</output>}
      </form>
    </>
  )
}
