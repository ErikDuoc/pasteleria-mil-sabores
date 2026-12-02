import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { Login } from './Login'

const renderLogin = () =>
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/tienda" element={<p>Página tienda</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )

const mockRespuesta = (status, cuerpo) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': 'application/json' } }),
  )

const ingresar = async (password) => {
  await userEvent.type(screen.getByLabelText(/correo electrónico/i), 'admin@milsabores.cl')
  await userEvent.type(screen.getByLabelText(/contraseña/i), password)
  await userEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))
}

describe('Login', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('inicia sesión, guarda los tokens y redirige a la tienda', async () => {
    const fetchMock = mockRespuesta(200, {
      accessToken: 'access',
      refreshToken: 'refresh',
      usuario: { id: 1, nombre: 'Administrador', email: 'admin@milsabores.cl', rol: 'ADMIN' },
      beneficios: [],
    })
    renderLogin()

    await ingresar('Admin123!')

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      email: 'admin@milsabores.cl',
      password: 'Admin123!',
    })
    expect(await screen.findByText('Página tienda')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('milsabores.sesion')).usuario.nombre).toBe('Administrador')
  })

  it('muestra el error del backend con credenciales incorrectas', async () => {
    mockRespuesta(401, { status: 401, message: 'Correo o contraseña incorrectos' })
    renderLogin()

    await ingresar('mala')

    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos')
    expect(localStorage.getItem('milsabores.sesion')).toBeNull()
  })
})
