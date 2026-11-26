const sql = require("mssql");

const config = {
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: 1433,
    options: {
        encrypt: true,
        trustServerCertificate: false
    }
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log("Ket noi Azure SQL thanh cong!");
        return pool;
    })
    .catch(err => {
        console.error("Loi ket noi Azure SQL:", err.message);
        throw err;
    });

module.exports = {
    sql,
    poolPromise
};