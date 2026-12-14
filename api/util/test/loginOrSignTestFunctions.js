const {
    adjustUserDataBeforeSave, createUser, ChangeErrToHttpErrorIfIsUserDuplicated, getUser,
    updateOneUser
} = require("../loginOrSign");

// Erros
const HTTPErrors = require("../HTTPErrors");

// Modelos
const {Supplier, Client, User} = require("../../models/models");

const req = {};

function createReq() {
    req.body = {
        name: "teste",
        address: "teste",
        password: "teste",
        email: "teste@teste.com",
        identityDocument: "12.345.678./9101-11",
    }
}

function mockModelFunctions() {
    jest.spyOn(User, "findOne").mockReturnValue({
        exec: jest.fn().mockResolvedValue(req.body)
    });
    jest.spyOn(User, "findOneAndUpdate").mockResolvedValue(req.body);
}

async function expectUserDataToBePrepared(userType) {
    const userData = getUserData(userType);
    req.body.isSupplier = userType;

    const response = await adjustUserDataBeforeSave(req);
    expect(response).toEqual(userData);
}

function getUserData(userType) {
    return {
        name: req.body.name,
        email: req.body.email,
        address: req.body.address,
        password: "123456",
        cnpj_cpf: req.body.identityDocument,
        isSupplier: userType,
    };
}

async function expectUserModelToBeCreated(userType) {
    req.body.isSupplier = userType;

    const responseUserData = await adjustUserDataBeforeSave(req);
    const user = createUser(responseUserData);
    expect(user.constructor).toEqual(User);
}

function expectOriginalErrorToBeReturned(err) {
    const returnedError = ChangeErrToHttpErrorIfIsUserDuplicated(err);
    expect(returnedError).toEqual(err);
}

async function expectUserToBeFound() {
    const user = await getUser({cnpj_cpf: req.body.identityDocument});
    expect(User.findOne).toHaveBeenCalledWith({ cnpj_cpf: "12.345.678./9101-11" });
    expect(user).toEqual(req.body);
}

async function expectNotFoundErrorWhenUserNotFound() {
    User.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null)
    });

    await expect(getUser({cnpj_cpf: req.body.identityDocument})).rejects.toThrow(new HTTPErrors("Usuario não encontrado", 404));
    expect(User.findOne).toHaveBeenCalledWith({ cnpj_cpf: "12.345.678./9101-11" });
}

async function expectUpdatedUser() {
    const updatedUser = await updateOneUser({_id: 1}, req.body);
    expect(updatedUser).toEqual(req.body);
    expect(User.findOneAndUpdate).toHaveBeenCalledWith({_id: 1}, {$set: req.body});
}

async function expectNotFoundErrorWhenUserNotFoundInUpdate() {
    User.findOneAndUpdate.mockResolvedValue(null);
    await expect(updateOneUser({_id: 1}, req.body)).rejects.toThrow(new HTTPErrors("Usuario não encontrado", 404));
    expect(User.findOneAndUpdate).toHaveBeenCalledWith({_id: 1}, {$set: req.body});
}

module.exports = {
    createReq, mockModelFunctions, 
    expectUserDataToBePrepared, expectUserModelToBeCreated, 
    expectOriginalErrorToBeReturned, expectUserToBeFound, 
    expectNotFoundErrorWhenUserNotFound, expectUpdatedUser, 
    expectNotFoundErrorWhenUserNotFoundInUpdate
};