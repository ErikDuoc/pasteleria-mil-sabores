import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { Registro } from './Registro'

const renderRegistro = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <Registro />
      </AuthProvider>
    </MemoryRouter>,
  )

// Simula una respuesta del backend
const mockRespuesta = (status, cuerpo) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': 'application/json' } }),
  )

const respuestaExitosa = (beneficios) => ({
  accessToken: 'access',
  refreshToken: 'refresh',
  usuario: { id: 2, nombre: 'Ana Pérez', email: 'ana@duocuc.cl', rol: 'CLIENTE' },
  beneficios,
})

const llenarFormulario = async ({ codigo } = {}) => {
  await userEvent.type(screen.getByLabelText(/nombre \*/i), 'Ana Pérez')
  await userEvent.type(screen.getByLabelText(/correo electrónico \*/i), 'ana@duocuc.cl')
  await userEvent.type(screen.getByLabelText(/contraseña \*/i), 'Clave1234')
  await userEvent.type(screen.getByLabelText(/fecha de nacimiento \*/i), '2000-05-15')
  if (codigo) await userEvent.type(screen.getByLabelText(/código promocional/i), codigo)
  await userEvent.click(screen.getByLabelText(/acepto los términos/i))
  await userEvent.click(screen.getByRole('button', { name: /registrarse/i }))
}

describe('Registro', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('renderiza todos los campos del formulario', () => {
    renderRegistro()

    expect(screen.getByLabelText(/nombre \*/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/correo electrónico \*/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/contraseña \*/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/fecha de nacimiento \*/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/código promocional/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/acepto los términos/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /registrarse/i })).toBeInTheDocument()
  })

  it('envía los datos al backend y muestra los beneficios que devuelve', async () => {
    const fetchMock = mockRespuesta(201, respuestaExitosa([
      '10% de descuento de por vida aplicado por código FELICES50.',
      'Torta gratis en tu cumpleaños por ser estudiante de Duoc UC.',
    ]))
    renderRegistro()

    await llenarFormulario({ codigo: 'FELICES50' })

    const [url, opciones] = fetchMock.mock.calls[0]
    expect(url).toMatch(/\/auth\/register$/)
    expect(JSON.parse(opciones.body)).toEqual({
      nombre: 'Ana Pérez',
      email: 'ana@duocuc.cl',
      password: 'Clave1234',
      fechaNacimiento: '2000-05-15',
      codigoPromocional: 'FELICES50',
    })

    expect(await screen.findByText(/10% de descuento de por vida/i)).toBeInTheDocument()
    expect(screen.getByText(/torta gratis en tu cumpleaños/i)).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('milsabores.sesion')).accessToken).toBe('access')
  })

  it('muestra el mensaje por defecto cuando no hay beneficios', async () => {
    mockRespuesta(201, respuestaExitosa([]))
    renderRegistro()

    await llenarFormulario()

    expect(await screen.findByText(/registro exitoso sin promociones especiales/i)).toBeInTheDocument()
  })

  it('muestra el mensaje de error del backend (correo ya registrado)', async () => {
    mockRespuesta(409, { status: 409, message: 'Ya existe una cuenta con ese correo' })
    renderRegistro()

    await llenarFormulario()

    expect(await screen.findByRole('alert')).toHaveTextContent('Ya existe una cuenta con ese correo')
    expect(localStorage.getItem('milsabores.sesion')).toBeNull()
  })
})
