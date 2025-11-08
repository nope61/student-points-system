import Database from "better-sqlite3";

const db = new Database("./drizzle/db.sqlite");

const updateStudent = db.prepare("UPDATE students SET goldenTalismans = ?, rainbowStones = ? WHERE id = ?");
updateStudent.run(50, 5, 1);

console.log("成功給學生1添加 50個金符 和 5個彩石");

const student = db.prepare("SELECT * FROM students WHERE id = 1").get();
console.log("學生1:", student.name, "金符:", student.goldenTalismans, "彩石:", student.rainbowStones);

db.close();
