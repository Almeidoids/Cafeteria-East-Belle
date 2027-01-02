const express = require("express");
const app = express.Router();
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");

// UTIL
const connect = require("./util/connect");
const { getTkn, setTkn, setVerifyAccountTkn, verifyToken } = require("./util/authentication");
const { User } = require("./models/models");
const { createUser, ChangeErrToHttpErrorIfIsUserDuplicated, getUser, adjustUserDataBeforeSave, updateOneUser } = require("./util/loginOrSign");
const HTTPErrors = require("./util/HTTPErrors");
const createEmailTransport = require("./util/email");

app.use(express.json());

app.get("/", connect, async (req, res, next) => {
    try {
        req.user = getTkn(req, res);

        const user = await getUser({ name: req.user.name });

        const returnUser = {
            name: req.user.name, 
            isSupplier: user.isSupplier, 
            active: user.active
        }

        res.json({ user: returnUser });
    }
    catch (err) {
        next(err);
    }
})

app.get("/supplier/:supplier", connect, async (req, res, next) => {
    const { supplier } = req.params;

    try {
        const dbSupplier = await User.findOne({ name: supplier, isSupplier: true }).exec();

        if (!dbSupplier) throw new HTTPErrors("Fornecedor não encontrado", 404);
        else res.json({ id: dbSupplier._id });
    }

    catch (err) {
        next(err);
    }
})

app.post("/cadastro", connect,

    async function (req, res, next) {
        const data = await adjustUserDataBeforeSave(req);
        const isSupplier = req.body.isSupplier;
        const newUser = createUser(data);

        try {
            await newUser.save();
            req.isSupplier = isSupplier;
            req.active = false;
            next();
        }
        catch (err) {
            err = ChangeErrToHttpErrorIfIsUserDuplicated(err);
            next(err);
        }
    },
    setTkn,
);

app.post("/login", connect,
    async function (req, res, next) {
        const { identifier, password, isSupplier } = req.body;
        try {
            const user = await getUser(isSupplier ? { cnpj_cpf: identifier } : { email: identifier });
            const cryPassword = user.password;
            const uncryPassword = await bcrypt.compare(password, cryPassword);

            if (!uncryPassword) {
                throw new HTTPErrors("Senha incorreta", 401);
            }

            req.body.name = user.name;
            req.isSupplier = isSupplier;
            req.active = user.active;
            next()
        }
        catch (err) {
            next(err);
        }
    },
    setTkn
);

app.route("/:username/edit").get(connect, async (req, res, next) => {
    const { username } = req.params;

    try {
        const user = await getUser({ name: username });

        const data = {
            id: user._id,
            name: user.name,
            email: user.email,
            address: user.address,
        };

        res.json({ data: data });
    }

    catch (err) {
        next(err);
    }
})
    .post(connect, async (req, res, next) => {
        const items = req.body;
        const { username } = req.params;

        try {
            const user = await updateOneUser({ name: username }, items);

            if ("name" in items) {
                req.isSupplier = user.isSupplier;
                req.active = user.active;
                setTkn(req, res);
            }
            else {
                res.send("Sucesso");
            }
        }

        catch (err) {
            next(err);
        }
    }
    )

app.post("/:username/edit/senha", connect, async (req, res, next) => {
    const { oldPassword, newPassword } = req.body;
    const { username } = req.params;

    try {
        const user = await getUser({ name: username });

        const verifyPassword = await bcrypt.compare(oldPassword, user.password);

        if (verifyPassword) {
            const cryPassword = await bcrypt.hash(newPassword, 10);

            user.password = cryPassword;
            await user.save();

            res.send("Sucesso");
        }

        else {
            throw new HTTPErrors("Senha incorreta", 401);
        }
    }

    catch (err) {
        next(err);
    }
})

app.post("/sendVerifyEmail", connect, async (req, res, next) => {
    const username = req.body.user;
    try {
        const user = await getUser({ name: username });
        req.email = user.email;
        req.tkn = setVerifyAccountTkn(user);
        next();
    }
    catch (err) {
        next(err);
    }
}, async function (req, res, next) {
    req.transport = createEmailTransport();

    try {
        const emailResult = await req.transport.sendMail({
            from: "Cafeteria East Belle <cafeteriaeastbelle@gmail.com>",
            to: req.email,
            subject: `Valide sua conta`,
            html: `
                <html>
                    <head>
                        <link rel="preconnect" href="https://fonts.googleapis.com">
                        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                        <link href="https://fonts.googleapis.com/css2?family=Candal&display=swap" rel="stylesheet">
                    </head>
                    <body style = "background-color: #F9DBBD">
                        <center>
                            <h1 style = "
                                color: #2b061e; 
                                margin-left: 10px; 
                                margin-top: 10px;
                                font-family: 'Candal', 'Roboto, sans-serif;
                            ">
                                Valide sua conta clicando no botão abaixo
                            </h1>
                            <br/>
                            <a href = "http://localhost:3000/verificarConta/${req.tkn}" target = "_blank">
                                <button style = "
                                    width: 10rem;
                                    margin-top: 5%;
                                    border: none;
                                    background-color: #40C9A2;
                                    border-radius: 5px;
                                    font-family: 'Candal', 'Roboto', sans-serif;
                                    font-size: 16px;
                                    color: #FFF;
                                    height: 2.5rem;
                                    cursor: pointer;
                                ">
                                    Valide sua conta
                                </button>
                            </a>
                        </center>
                    </body>
                </html>
            `,
            text: `Valide sua conta.\n`,
        })
    
        if (emailResult.rejected.length > 0) {
            throw new HTTPErrors("Destinatário rejeitado.", 550);
        }

        res.json({text: "Email enviado! Acesse sua caixa de e-mail e siga as intruções para validar sua conta"});
    }
    catch (err) {
        next(err);
    }
})

app.post("/validateUser", connect, async function (req, res, next) {
    const { account } = req.body;

    try {
        const id = verifyToken(account);
        const user = await getUser({_id: id});
        user.active = true;
        await user.save();
        res.json({message: "Sucesso"});
    }
    catch (err) {
        next(err);
    }
})

app.post("/sendChangeAccountTypeEmail", connect, async (req, res, next) => {
    const username = req.body.user;
    try {
        const user = await getUser({ name: username });
        req.email = user.email;
        req.tkn = setVerifyAccountTkn(user);
        next();
    }
    catch (err) {
        next(err);
    }
}, async function (req, res, next) {
    req.transport = createEmailTransport();

    try {
        const emailResult = await req.transport.sendMail({
            from: "Cafeteria East Belle <cafeteriaeastbelle@gmail.com>",
            to: req.email,
            subject: `Trocar acesso de conta para fornecedor`,
            html: `
                <html>
                    <head>
                        <link rel="preconnect" href="https://fonts.googleapis.com">
                        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                        <link href="https://fonts.googleapis.com/css2?family=Candal&display=swap" rel="stylesheet">
                    </head>
                    <body style = "background-color: #F9DBDD;">
                        <center>
                            <h1 style = "
                                color: #2b061e; 
                                margin-left: 10px; 
                                margin-top: 10px;
                                font-family: 'Candal', 'Roboto, sans-serif;
                            ">
                                Para se tornar fornecedor, siga as instruções presentes no link abaixo.
                            </h1>
                            <br/>
                            <a href = "http://localhost:3000/comercial/torne-seFornecedor/${req.tkn}" target = "_blank">
                                <button style = "
                                    width: 10rem;
                                    margin-top: 5%;
                                    border: none;
                                    background-color: #40C9A2;
                                    border-radius: 5px;
                                    font-family: 'Candal', 'Roboto', sans-serif;
                                    font-size: 16px;
                                    color: #FFF;
                                    height: 2.5rem;
                                    cursor: pointer;
                                ">
                                    Torne-se Fornecedor
                                </button>
                            </a>
                        </center>
                    </body>
                </html>
            `,
            text: `Valide sua conta.\n`,
        })
    
        if (emailResult.rejected.length > 0) {
            throw new HTTPErrors("Destinatário rejeitado.", 550);
        }

        res.json({text: "Email enviado! Acesse sua caixa de e-mail e siga as intruções para validar sua conta"});
    }
    catch (err) {
        next(err);
    }
})


app.get("/exit", (req, res) => {
    res.clearCookie("acessToken", { path: "/" });
    res.clearCookie("refreshToken", { path: "/" });

    res.send("Limpeza concluida");
})

module.exports = app;
