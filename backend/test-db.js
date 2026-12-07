require("dotenv").config();
const sql = require("mssql");

const config = {
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT || 1433),
    options: {
        encrypt: process.env.DB_SERVER !== "localhost",
        trustServerCertificate: process.env.DB_SERVER === "localhost"
    }
};

async function test() {
    try {
        const pool = await sql.connect(config);

        const result = await pool.request().query(
            "SELECT DB_NAME() AS DatabaseName"
        );

        console.log("KET NOI THANH CONG!");
        console.log(result.recordset);

        await pool.close();
    } catch (err) {
        console.log("LOI:", err.message);
    }
}

test();
