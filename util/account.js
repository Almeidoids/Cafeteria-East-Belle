import { redirect } from "next/navigation";

const pathToRedirectBySupplier = Object.freeze({
    true : `/comercial/fornecedor/`,
    false : "/"
});

export default async function editAccount(e, bdData, setAlert) {
    e.preventDefault();
    console.log(bdData);

    let [items, data] = setAccountItemsBy(e, bdData);
    const isSupplier = bdData.isSupplier;

    items = deleteNotEdited(items, data);
    const res = await makeEditRequestBy(data.name, items);
    leadResult(res, setAlert, isSupplier);
}

export function setAccountItemsBy(e, bdData) {
    const items = {
        name: e.target.name.value,
        email: e.target.email.value,
        address: e.target.address.value,
    }
    const { data } = bdData;
    delete data.isSupplier;

    return [items, data];
}

export function deleteNotEdited(items, data) {
    Object.entries(data).forEach(function ([key, value]) {
        if (items[key] === value) delete items[key];
    })

    return items;
}

export async function makeEditRequestBy(name, items) {
    const res = await fetch(`/account/${name}/edit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(items),
    });

    return res;
}

function leadResult(res, setAlert, isSupplier) {
    if (!res.ok) {
        setErrorAlert(setAlert, res);
    }
    else {
        // redirectBy(isSupplier);
        redirect(pathToRedirectBySupplier[isSupplier]);
    }
}

async function setErrorAlert(setAlert, res) {
    const { error } = await res.json();
    setAlert(error);
}

function redirectBy(isSupplier) {
    if (type === "supplier") {
        console.log("fornecedor");
        redirect(`/comercial/fornecedor/`);
    }
    if (type === "client") {
        console.log("cliente");
        redirect(`/`);
    }
}

export async function redefinePassword(e, setAlert, userInfo) {
    e.preventDefault();

    const [oldPassword, newPassword, repeatPassword] = getPasswordsBy(e.target);

    if (newPassword === repeatPassword) {
        const res = await makeEditPasswordRequestBy(oldPassword, newPassword, `/account/${userInfo.name}/edit/senha`);
        leadResult(res, setAlert, userInfo.isSupplier);
    }

    else {
        setAlert("Uma das senhas é inválida");
    }
}

function getPasswordsBy(target) {
    return [
        target.pass.value,
        target.newPassword.value,
        target.repeatPassword.value
    ];
}

async function makeEditPasswordRequestBy(oldPassword, newPassword, path) {
    const data = { oldPassword, newPassword }

    const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    })

    return res;
}
