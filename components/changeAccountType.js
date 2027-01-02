"use client"

import { useRef, useState } from "react"
import { redirect } from "next/navigation";

// Fontes
import { candal } from "../public/fonts/fonts";

// Utilitários
import { fadeInAndOutAnimation } from "../util/animation";
import Alert from "./alert";


export function ConfirmChangeAccount({user}) {
    const [alert, setAlert] = useState("");
    const [alertType, setAlertType] = useState("");
    const refConfirmChangeAccountMessage = useRef(null);
    const refEmailMessage = useRef(null);
    return (
        <div className={candal.variable} >
            <div className = "showMessage" ref={refConfirmChangeAccountMessage}>
                <h4 className={candal.className} style={{ textAlign: "center" }}>Identificamos que você possui uma conta como cliente. Deseja trocar o tipo de sua conta para a de um fornecedor?</h4>
                <div style={{ display: "flex" }}>
                    <button
                        className={`btnSubmit`}
                        style={{ margin: 10 }}
                        onClick={() => fadeInAndOutAnimation(refEmailMessage.current, refConfirmChangeAccountMessage.current)}
                    >
                        Sim
                    </button>
                    <button
                        className={`btnReset`}
                        style={{ margin: 10 }}
                        onClick={() => redirect("/")}
                    >
                        Não
                    </button>
                </div>
            </div>

            <div className= "hideMessage" ref = {refEmailMessage}>
                <h4 className={candal.className} style={{ textAlign: "center" }}>Para concluir a alteração do tipo de conta, é necessário validar seu acesso. Desta forma, enviaremos um link de confirmação para seu e-mail cadastrado.</h4>
                <div style={{ display: "flex" }}>
                    <button
                        className={`btnSubmit`}
                        style={{ margin: 10 }}
                        onClick={() => sendEmail(user, setAlert, setAlertType)}
                    >
                        Enviar e-mail
                    </button>
                    <button
                        className={`btnReset`}
                        style={{ margin: 10 }}
                        onClick={() => redirect("/")}
                    >
                        Cancelar
                    </button>
                </div>
            </div>

            <Alert alert={alert} setAlert={setAlert} type = {alertType} />
        </div>
    )
}

async function sendEmail(user, setAlert, setAlertType) {
    console.log(user);
    const res = await fetch("/account/sendChangeAccountTypeEmail", {
        method: "POST",
        headers: { "Content-Type" : "application/json" },
        body: JSON.stringify({user})
    });

    const result = await res.json();
    setAlert(res.ok ? result.text : result.err);
    setAlertType(res.ok ? "success" : "failure");
}