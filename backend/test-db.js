const sql = require("mssql");

const config = {
    server: "thinkdev-store-sql2026.database.windows.net",
    database: "ThinkDevStoreDB",
    user: "thinkdevadmin@thinkdev-store-sql2026",
    password: "",
    port: 1433,
    options: {
        encrypt: true,
        trustServerCertificate: false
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