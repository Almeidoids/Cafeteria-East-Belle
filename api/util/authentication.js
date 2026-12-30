const jwt = require("jsonwebtoken");
const HTTPErrors = require("./HTTPErrors");

function setTkn(req, res) {
    const { name } = req.body;
    const { isSupplier } = req;

    const acessToken = jwt.sign({ name, isSupplier }, process.env.secretKey, { expiresIn: "30m" });
    const refreshToken = jwt.sign({ name, isSupplier }, process.env.secretKey, { expiresIn: "3d" });

    setTknCookies(res, acessToken, refreshToken);
    res.send("Sucesso");
}

function setTknCookies(res, acessToken, refreshToken) {
    const fifteenMinutes = 1000 * 60 * 15;
    const threeDays = 1000 * 60 * 60 * 24 * 3;

    setCookie(res, { label: "acessToken", value: acessToken }, fifteenMinutes);
    setCookie(res, { label: "refreshToken", value: refreshToken }, threeDays);
}


function setCookie(res, tkn, timeInMinutes) {
    // Define o cookie, com propriedades seguras, para o front-end não ser capaz de acessá-los
    res.cookie(tkn.label, tkn.value, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: timeInMinutes,
        path: "/"
    });
}

function getTkn(req, res) {
    const cookies = getCookie(req);

    const { refreshToken } = cookies;
    let { acessToken } = cookies;

    if (!acessToken && refreshToken) {
        acessToken = refreshTkn(refreshToken, res);
    }

    const returnTkn = verifyToken(acessToken)
    return returnTkn;
}

// Função para pegar os cookies
function getCookie(req) {
    const cookiesOriginal = req.headers.cookie;
    const cookies = {};

    if (!cookiesOriginal) throw new HTTPErrors("Faça login em sua conta primeiro", 401);

    cookiesOriginal.split(";").forEach(function (item) {
        const [key, value] = item.trim().split("=");
        cookies[key] = value;
    })

    return cookies;
}

function refreshTkn(refreshToken, res) {
    let resultTkn = null;

    jwt.verify(refreshToken, process.env.secretKey, function (err, user) {
        if (err) {
            throw new HTTPErrors("Sua sessão expirou", 403);
        }

        const newAcessToken = jwt.sign({ 
            name: user.name, 
            isSupplier: user.isSupplier, 
        }, process.env.secretKey, { expiresIn: "30m" });

        const newRefreshToken = jwt.sign({ 
            name: user.name, 
            isSupplier: user.isSupplier, 
        }, process.env.secretKey, { expiresIn: "3d" });

        setTknCookies(res, newAcessToken, newRefreshToken);

        resultTkn = newAcessToken;
    })

    return resultTkn;
}

function verifyToken(tkn) {
    let returnTkn = null;

    jwt.verify(tkn, process.env.secretKey, function (err, tknValue) {
        if (err) {
            throw new HTTPErrors("Acesso NÃO autorizado", 403);
        };

        returnTkn = tknValue;
    })

    return returnTkn;
}

function setVerifyAccountTkn(user) {
    const verifyTkn = jwt.sign({ _id: user._id }, process.env.secretKey, { expiresIn: "15m" });
    return verifyTkn;
}

module.exports = { setTkn, getTkn, setVerifyAccountTkn, verifyToken };