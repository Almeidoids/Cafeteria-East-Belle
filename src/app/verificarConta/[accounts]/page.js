// Componentes
import Menu from "../../../../components/menu";
import Rodape from "../../../../components/rodape";
import ValidateButton from "../../../../components/validateButton";

// Fontes
import { candal } from "../../../../public/fonts/fonts";

// Estilos
import styles from "../../../../style/validateAccount.module.css";

export default async function VerificarConta({params}) {
    const {accounts} = await params;
    
    return (
        <div style={candal.style}>
            <Menu />

            <div className = {styles.buttonDiv}>
                <ValidateButton account = { accounts } />
            </div>

            <Rodape />
        </div>
    )
}