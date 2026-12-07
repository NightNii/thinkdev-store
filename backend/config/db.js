require("dotenv").config();
const sql = require("mssql");

const config = {
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT || 1433),
    options: {
        encrypt: true,
        trustServerCertificate: process.env.DB_SERVER === "localhost"
    }
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log("Ket noi SQL Server thanh cong!");
        return pool;
    })
    .catch(err => {
        console.error("Loi ket noi SQL Server:", err.message);
        throw err;
    });

module.exports = {
    sql,
    poolPromise
};
