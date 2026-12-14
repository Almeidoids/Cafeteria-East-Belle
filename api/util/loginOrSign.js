const { Client, Supplier, User } = require("../models/models");
const bcrypt = require("bcrypt");
const HTTPErrors = require("./HTTPErrors");

const user = Object.freeze({
    client: { model: Client, search: "email" },
    supplier: { model: Supplier, search: "cnpj_cpf" }
});

async function adjustUserDataBeforeSave(req) {
    let { name, address, password, email, identityDocument, isSupplier } = req.body;
    const cryPassword = await bcrypt.hash(password, 10);

    return {
        name: name,
        email: email,
        address: address,
        password: cryPassword,
        cnpj_cpf: identityDocument,
        isSupplier: isSupplier
    }
}

function createUser(data) {
    return new User(data);
}

function ChangeErrToHttpErrorIfIsUserDuplicated(err) {
    console.log("Erro lançado");
    console.log(err);
    if (err.code === 11000) {
        return new HTTPErrors("Este usuário já existe", 400);
    }
    console.log("Após if");

    return err;
}

async function getUser(search) {
    const returnUser = await User.findOne(search).exec();
    throwErrorIfNotFinded(returnUser);

    return returnUser;
}

function throwErrorIfNotFinded(target) {
    if (!target) {
        throw new HTTPErrors("Usuario não encontrado", 404);
    }
}

async function updateOneUser(search, items) {
    const returnUser = await User.findOneAndUpdate(search, { $set: items })
    throwErrorIfNotFinded(returnUser);

    return returnUser;
}

module.exports = {
    adjustUserDataBeforeSave,
    createUser,
    ChangeErrToHttpErrorIfIsUserDuplicated,
    getUser,
    updateOneUser
};
