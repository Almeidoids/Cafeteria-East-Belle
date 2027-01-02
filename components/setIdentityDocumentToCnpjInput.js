"use client"

import { useState, useRef, useEffect } from "react";

// Estilos
import styles from "../style/cadastro.module.css";

// Utilitários
import { createMaskOf } from "../util/masks";

export default function SetIdentityDocumentToCNPJInput({parentCnpj}) {
    const [cnpj, setCnpj] = useState("");
    const refCNPJ = useRef(null);

    useEffect(() => {
        setCnpj(createMaskOf(
            refCNPJ.current, /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, [".", ".", "/", "-"]
        ));
    }, [cnpj])

    return (
        <div>
            <h4 style = {{textAlign: "center"}}>Informe seu CNPJ</h4>
            <input 
                type = "text" 
                value = {cnpj} 
                maxLength = {18} 
                onChange = {(e) => setCnpj(e.currentTarget.value)} 
                className = {styles.input}
                ref = {refCNPJ}
                pattern = "\\d{2}\\.\\d{3}\\.\\d{3}\\/\\d{4}-\\d{2}"
                required
            />
            <div style = {{display: "flex"}}>
                <button
                        className={`btnSubmit`}
                        style={{ margin: 10 }}
                        // onClick={() => fadeInAndOutAnimation(refEmailMessage.current, refConfirmChangeAccountMessage.current)}
                    >
                        Continuar
                    </button>
                    <button
                        className={`btnReset`}
                        style={{ margin: 10 }}
                        // onClick={() => redirect("/")}
                    >
                        Voltar
                    </button>
            </div>
        </div>
    )
}