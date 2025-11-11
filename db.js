import mysql from "mysql2";

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "uts_iot_db"
});

db.connect(err => {
  if (err) throw err;
  console.log("Database connected!");
});

export default db;
