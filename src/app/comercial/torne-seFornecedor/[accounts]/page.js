
import { candal } from "../../../../../public/fonts/fonts";

export default function BeSupplier({params}) {
    let cnpj = null;

    return (
        <div style = {candal.style}>
            <div className = "showMessage">
                <h4 style = {{textAlign: "center"}}>Deseja cadastrar um CNPJ de sua empresa como Fornecedor?</h4>
                <div style={{ display: "flex" }}>
                    <button
                        className={`btnSubmit`}
                        style={{ margin: 10 }}
                        // onClick={() => fadeInAndOutAnimation(refEmailMessage.current, refConfirmChangeAccountMessage.current)}
                    >
                        Cadastrar CNPJ
                    </button>
                    <button
                        className={`btnSubmit`}
                        style={{ margin: 10, backgroundColor: "#797D81" }}
                        // onClick={() => redirect("/")}
                    >
                        Seguir com CPF
                    </button>
                </div>
                <p style = {{color: "#2B061E"}}>Como Fornecedor, você realizará seu login com CPF ou CNPJ, ao invés do e-mail</p>
            </div>
            <div className = "hideMessage">
                <h4 style = {{textAlign: "center"}}>Informe seu CNPJ</h4>
                <input type = "text" />
            </div>
        </div>
    )
}