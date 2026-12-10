import React, { useEffect, useState } from 'react'
import { Card, Form, Button, Row, Col, Table, Alert, Badge } from 'react-bootstrap'
import adminService from '../../services/adminService'

export default function AdminMatriculas() {
  const [estudiantes, setEstudiantes] = useState([])
  const [cursos, setCursos] = useState([])
  const [estudianteId, setEstudianteId] = useState('')
  const [cursoId, setCursoId] = useState('')
  const [matriculas, setMatriculas] = useState([])
  const [busquedaMatricula, setBusquedaMatricula] = useState('')
  const [cargandoMatriculas, setCargandoMatriculas] = useState(false)
  const [errorMatriculas, setErrorMatriculas] = useState(false)
  const [vacantes, setVacantes] = useState(null)
  const [cruceAlerta, setCruceAlerta] = useState(null)
  const [errorValidacionCruce, setErrorValidacionCruce] = useState(false)
  const [validandoCruce, setValidandoCruce] = useState(false)
  const [matriculando, setMatriculando] = useState(false)
  const [error, setError] = useState(null)
  const [mensaje, setMensaje] = useState(null)

  const cargarBase = async () => {
    const [e, c] = await Promise.all([adminService.listarEstudiantes(), adminService.listarCursos()])
    setEstudiantes(e)
    setCursos(c)
  }

  useEffect(() => { cargarBase() }, [])

  useEffect(() => {
    if (cursoId) {
      setMatriculas([])
      setBusquedaMatricula('')
      setCargandoMatriculas(true)
      setErrorMatriculas(false)
      adminService.matriculasDeCurso(cursoId)
        .then(setMatriculas)
        .catch(() => {
          setMatriculas([])
          setErrorMatriculas(true)
        })
        .finally(() => setCargandoMatriculas(false))
      adminService.vacantesDeCurso(cursoId).then(setVacantes).catch(() => setVacantes(null))
    } else {
      setMatriculas([])
      setErrorMatriculas(false)
      setCargandoMatriculas(false)
      setVacantes(null)
    }
  }, [cursoId])

  useEffect(() => {
    if (estudianteId && cursoId) {
      setValidandoCruce(true)
      setErrorValidacionCruce(false)
      adminService.validarCruceHorario(estudianteId, cursoId)
        .then(res => {
          if (res.hayCruce) {
            setCruceAlerta(res.mensaje)
          } else {
            setCruceAlerta(null)
          }
        })
        .catch(() => {
          setCruceAlerta(null)
          setErrorValidacionCruce(true)
        })
        .finally(() => setValidandoCruce(false))
    } else {
      setCruceAlerta(null)
      setErrorValidacionCruce(false)
      setValidandoCruce(false)
    }
  }, [estudianteId, cursoId])

  const matricular = async (e) => {
    e.preventDefault()
    setError(null)
    setMensaje(null)
    if (!estudianteId || !cursoId) return
    setMatriculando(true)
    try {
      await adminService.matricular(estudianteId, cursoId)
      setMensaje('Estudiante matriculado correctamente.')
      adminService.matriculasDeCurso(cursoId).then(setMatriculas)
      adminService.vacantesDeCurso(cursoId).then(setVacantes).catch(() => setVacantes(null))
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo matricular al estudiante.')
    } finally {
      setMatriculando(false)
    }
  }

  const terminoBusqueda = busquedaMatricula.trim().toLowerCase()
  const matriculasFiltradas = matriculas.filter((matricula) => {
    const usuario = matricula.estudiante?.usuario
    const datosEstudiante = [usuario?.codigo, usuario?.nombres, usuario?.apellidos]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return datosEstudiante.includes(terminoBusqueda)
  })

  return (
    <>
      <Card className="card-custom p-3 mb-3">
        <h5>Matricular estudiante en un curso</h5>
        {mensaje && <Alert variant="success" onClose={() => setMensaje(null)} dismissible>{mensaje}</Alert>}
        {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}
        <Form onSubmit={matricular}>
          <Row className="g-3 align-items-end">
            <Col md={5}>
              <Form.Label>Estudiante</Form.Label>
              <Form.Select value={estudianteId} onChange={(e) => setEstudianteId(e.target.value)} required>
                <option value="">Selecciona...</option>
                {estudiantes.map((es) => <option key={es.id} value={es.id}>{es.codigo} — {es.nombres} {es.apellidos}</option>)}
              </Form.Select>
            </Col>
            <Col md={5}>
              <Form.Label>Curso</Form.Label>
              <Form.Select value={cursoId} onChange={(e) => setCursoId(e.target.value)} required>
                <option value="">Selecciona...</option>
                {cursos.map((c) => <option key={c.id} value={c.id}>{c.codigo} — {c.nombre}</option>)}
              </Form.Select>
              {vacantes && (
                <div className="mt-1 small">
                  Aforo: <strong>{vacantes.inscritos} / {vacantes.capacidadMaxima}</strong>
                  <Badge bg={vacantes.vacantesDisponibles > 0 ? 'success' : 'danger'} className="ms-2">
                    {vacantes.vacantesDisponibles > 0 ? `${vacantes.vacantesDisponibles} vacantes disponibles` : 'Sin vacantes (Agotado)'}
                  </Badge>
                </div>
              )}
            </Col>
            <Col md={2}>
              <Button type="submit" className="w-100" disabled={matriculando || validandoCruce || errorValidacionCruce || Boolean(cruceAlerta) || (vacantes && vacantes.vacantesDisponibles <= 0)}>
                {matriculando ? 'Matriculando...' : validandoCruce ? 'Verificando horario...' : 'Matricular'}
              </Button>
            </Col>
          </Row>
          {cruceAlerta && (
            <Alert variant="warning" className="mt-3 mb-0">
              ⚠️ <strong>No se puede matricular:</strong> {cruceAlerta}
            </Alert>
          )}
          {errorValidacionCruce && (
            <Alert variant="danger" className="mt-3 mb-0">No se pudo verificar el horario. Intenta seleccionar el curso nuevamente.</Alert>
          )}
          {!cruceAlerta && !errorValidacionCruce && estudianteId && cursoId && !validandoCruce && (
            <Alert variant="success" className="mt-3 mb-0">Horario disponible para este estudiante.</Alert>
          )}
        </Form>
      </Card>

      <Card className="card-custom p-3">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Estudiantes matriculados {cursoId && `en el curso seleccionado`}</h5>
          {cursoId && !cargandoMatriculas && !errorMatriculas && (
            <Badge bg="secondary">
              {terminoBusqueda ? `${matriculasFiltradas.length} de ${matriculas.length} resultados` : `${matriculas.length} matriculados`}
            </Badge>
          )}
        </div>
        {errorMatriculas && <Alert variant="danger">No se pudieron cargar las matrículas. Intenta seleccionar el curso nuevamente.</Alert>}
        <Form.Control
          className="mt-2"
          type="search"
          placeholder="Buscar por código o nombre del estudiante"
          aria-label="Buscar matrículas por estudiante"
          value={busquedaMatricula}
          onChange={(e) => setBusquedaMatricula(e.target.value)}
        />
        <Table striped hover responsive className="mt-2">
          <thead><tr><th>Código</th><th>Estudiante</th><th>Fecha matrícula</th><th>Estado</th></tr></thead>
          <tbody>
            {matriculasFiltradas.map((m) => (
              <tr key={m.id}>
                <td>{m.estudiante?.usuario?.codigo}</td>
                <td>{m.estudiante?.usuario?.nombres} {m.estudiante?.usuario?.apellidos}</td>
                <td>{m.fechaMatricula}</td>
                <td>{m.estado}</td>
              </tr>
            ))}
            {cargandoMatriculas && <tr><td colSpan={4} className="text-center small-muted">Cargando matrículas...</td></tr>}
            {!cargandoMatriculas && !errorMatriculas && matriculasFiltradas.length === 0 && (
              <tr><td colSpan={4} className="text-center small-muted">
                {!cursoId
                  ? 'Selecciona un curso para ver sus matrículas'
                  : terminoBusqueda
                    ? 'No se encontraron matrículas con esa búsqueda'
                    : 'Aún no hay estudiantes matriculados en este curso'}
              </td></tr>
            )}
          </tbody>
        </Table>
      </Card>
    </>
  )
}
