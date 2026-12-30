"use client"

import { redirect } from "next/navigation";
import { useState } from "react";

// Componentes
import Alert from "./alert";

export default function ValidateButton({account}) {
    const [alert, setAlert] = useState("");
    const [alertType, setAlertType] = useState("");
    return (
        <div>
            <button
                className="btn btn-primary"
                style={{ backgroundColor: "#40C9A2", border: "none", height: 40 }}
                onClick={() => validateUser(account, setAlert, setAlertType)}
            >
                Valide sua conta
            </button>
            <Alert alert = {alert} setAlert = {setAlert} type = {alertType} />
        </div>
    )
}

async function validateUser(account, setAlert, setAlertType) {
    const res = await fetch("/account/validateUser", {
        method: "POST",
        headers: {"Content-Type" : "application/json"},
        body: JSON.stringify({account})
    });

    const result = await res.json();
    if (res.ok) {
        setAlert("Conta validada com sucesso.");
        setAlertType("success");
        setTimeout(() => redirect("/"), 1000);
    }
    else {
        setAlert(result.err);
        setAlertType("failure");
    }
}