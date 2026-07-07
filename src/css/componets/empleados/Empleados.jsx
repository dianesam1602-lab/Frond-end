import React from "react";
import axios from "axios";
import { urlApi } from "../../../services/apirest";
import FormularioEmpleado from "./FormularioEmpleado";
import Header from '../Header';

const modalStyles = {
    overlay: {
        position: 'fixed',
        top: 0, left: 0,
        width: '100%', height: '100%',
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
    },
    content: {
        backgroundColor: '#fff',
        padding: '30px',
        borderRadius: '8px',
        width: '500px',
        maxWidth: '90%',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
    }
};

class Empleados extends React.Component {
    state = {
        registros: [],
        pagina_actual: 1,
        total_paginas: 0,
        cadena_busqueda: "",
        limit: 10,
        token: localStorage.getItem("token"),

        // Modal
        mostrarmodal: false,
        empleadoSeleccionado: null
    }

    componentDidMount = () => {
        this.cargarDatos();
    }

    paginaSiguiente = () => {
        if (this.state.pagina_actual < this.state.total_paginas) {
            this.setState(
                { pagina_actual: this.state.pagina_actual + 1 },
                () => { this.cargarDatos() }
            )
        }
    }

    paginaAnterior = () => {
        if (this.state.pagina_actual > 1) {
            this.setState(
                { pagina_actual: this.state.pagina_actual - 1 },
                () => { this.cargarDatos() }
            )
        }
    }

    cargarDatos = () => {
        const { pagina_actual, cadena_busqueda, limit, token } = this.state;
        let url = urlApi + "empleados?page=" + pagina_actual + "&string=" + cadena_busqueda + "&limit=" + limit;

        axios
            .get(url, { headers: { 'Authorization': 'Bearer ' + token } })
            .then(response => {
                this.setState({
                    registros: response.data.data || [],
                    total_paginas: response.data.totalPage || 0
                });
            })
            .catch(error => {
                const { notificacion } = this.props;
                if (error.response && error.response.status === 401) {
                    notificacion("Sesión expirada. Por favor inicia sesión nuevamente.", "error");
                    localStorage.clear();
                    window.location.href = "/";
                } else {
                    notificacion("Error al cargar empleados.", "error");
                }
            });
    }

    // FIX: mostrarModalNuevo ahora activa 'mostrarmodal' (nombre correcto del state)
    mostrarModalNuevo = () => {
        this.setState({
            mostrarmodal: true,
            empleadoSeleccionado: null,
        });
    }

    // FIX: mostrarModalEditar ahora activa 'mostrarmodal' y carga el empleado correcto por id
    mostrarModalEditar = (id) => {
        const empleado = this.state.registros.find(emp => emp.id === id);
        this.setState({
            mostrarmodal: true,
            empleadoSeleccionado: empleado || null,
        });
    }

    // FIX: cerrarModal ahora actualiza 'mostrarmodal' (nombre correcto del state)
    cerrarModal = () => {
        this.setState({ mostrarmodal: false, empleadoSeleccionado: null });
    }

    alGuardar = () => {
        this.cargarDatos();
        this.cerrarModal();
    }

    eliminar = (id, nombre) => {
        const { token } = this.state;
        const { notificacion } = this.props;

        if (!window.confirm(`¿Estás seguro de eliminar a ${nombre}?`)) return;

        let url = urlApi + "empleados/" + id;
        axios
            .delete(url, { headers: { 'Authorization': 'Bearer ' + token } })
            .then(() => {
                notificacion("Empleado eliminado.", "success");
                this.cargarDatos();
            })
            .catch(() => notificacion("Error al eliminar empleado.", "error"));
    }

    cerrarSesion = () => {
        localStorage.clear();
        window.location.href = "/";
    }

    render() {
        const { registros, pagina_actual, total_paginas } = this.state;

        return (

            <div className="container-fluid py-4">
                <Header/>
                {/* Encabezado */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2 className="mb-0">Gestión de Empleados</h2>
                    <div>
                        {/* FIX: btn-success para "Nuevo" (semánticamente correcto) */}
                        <button className="btn btn-success me-2" onClick={this.mostrarModalNuevo}>
                            + Nuevo
                        </button>
                        <button className="btn btn-outline-danger" onClick={this.cerrarSesion}>
                            Cerrar sesión
                        </button>
                    </div>
                </div>

                {/* Tabla */}
                <div className="table-responsive">
                    <table className="table table-bordered table-hover align-middle">
                        <thead className="table-dark">
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Apellido</th>
                                <th>Cédula</th>
                                <th>Teléfono</th>
                                <th>Dirección</th>
                                <th>Correo corporativo</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {registros.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="text-center text-muted">No hay empleados registrados.</td>
                                </tr>
                            ) : (
                                registros.map((emp, index) => (
                                    <tr key={index}>
                                        <th scope="row">{emp.id}</th>
                                        <td>{emp.nombre}</td>
                                        <td>{emp.apellido}</td>
                                        <td>{emp.cedula}</td>
                                        <td>{emp.telefono}</td>
                                        <td>{emp.direccion}</td>
                                        <td>{emp.correo_corporativo}</td>
                                        <td>
                                            {/* FIX: era 'value', ahora es emp.id */}
                                            <svg
                                                onClick={() => this.mostrarModalEditar(emp.id)}
                                                style={{ cursor: 'pointer', marginRight: '10px' }}
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="26" height="26" viewBox="0 0 24 24"
                                                fill="none" stroke="#007aff" strokeWidth="1.5"
                                                strokeLinecap="round" strokeLinejoin="round"
                                            >
                                                <path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" />
                                                <path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" />
                                                <path d="M16 5l3 3" />
                                            </svg>

                                            {/* Botón eliminar */}
                                            <svg
                                                onClick={() => this.eliminar(emp.id, emp.nombre)}
                                                style={{ cursor: 'pointer' }}
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="26" height="26" viewBox="0 0 24 24"
                                                fill="none" stroke="#ff2d55" strokeWidth="1.5"
                                                strokeLinecap="round" strokeLinejoin="round"
                                            >
                                                <path d="M4 7l16 0" />
                                                <path d="M10 11l0 6" />
                                                <path d="M14 11l0 6" />
                                                <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
                                                <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
                                            </svg>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                    <button type="button" className="btn btn-secondary" onClick={this.paginaAnterior} style={{ marginRight: "10px" }}>Anterior</button>
                    <input type="text" readOnly value={pagina_actual + " De " + total_paginas} style={{ marginRight: "10px", textAlign: "center", width: "120px" }} />
                    <button type="button" className="btn btn-secondary" onClick={this.paginaSiguiente}>Siguiente</button>
                </div>

                {/* FIX: Modal correcto usando <FormularioEmpleado /> con sus props */}
                {this.state.mostrarmodal && (
                    <div className="modal-overlay" style={modalStyles.overlay}>
                        <div style={modalStyles.content}>
                            <FormularioEmpleado
                                empleadoAEditar={this.state.empleadoSeleccionado}
                                onClose={this.cerrarModal}
                                onGuardar={this.alGuardar}
                                notificacion={this.props.notificacion}
                            />
                        </div>
                    </div>
                )}

            </div>
        );
    }
}

export default Empleados;
