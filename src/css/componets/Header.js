import React from "react";
import { Button } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";

function Header() {
    const location = useLocation();
    const isActive = (path) => location.pathname === path;

    return (
        <div style={{ padding: "15px 0", borderBottom: "1px solid #dee2e6", marginBottom: "20px" }}>
            <center>
                <Link to='/tecnico'>
                    <Button variant={isActive('/tecnico') ? 'primary' : 'outline-primary'} style={{ marginRight: "10px" }}>
                        Técnicos
                    </Button>
                </Link>
                <Link to='/equipo'>
                    <Button variant={isActive('/equipo') ? 'primary' : 'outline-primary'} style={{ marginRight: "10px" }}>
                        Equipos
                    </Button>
                </Link>
                <Link to='/empleados'>
                    <Button variant={isActive('/empleados') ? 'primary' : 'outline-primary'} style={{ marginRight: "10px" }}>
                        Empleados
                    </Button>
                </Link>
            </center>
        </div>
    );
}

export default Header;