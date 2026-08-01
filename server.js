const express = require("express");
const fs = require("fs");
const path = require("path");
const os = require("os");
const app = express();
app.use(express.json());
app.use((req, res, next) => {
    const now = new Date();
    const log = `${now.toLocaleString()} ${req.method} ${req.url}\n`;
    fs.appendFile(logFile, log, (err) => {
        if (err) {
            console.log("Error writing log");
        }
    });
    next();
});
const studentsPath = path.join(__dirname, "students.json");
const logsFolder = path.join(__dirname, "logs");
const logFile = path.join(logsFolder, "server.log");
if (!fs.existsSync(studentsPath)) {
    fs.writeFileSync(studentsPath, "[]");
}
if (!fs.existsSync(logsFolder)) {
    fs.mkdirSync(logsFolder);
}
if (!fs.existsSync(logFile)) {
    fs.writeFileSync(logFile, "");
}
app.get("/", (req, res) => {
    res.json({
        message: "Assessment Running"
    });
});
app.get("/system", (req, res) => {
    res.json({
        operatingSystem: os.type(),
        platform: os.platform(),
        cpuArchitecture: os.arch(),
        totalMemory: `${Math.round(os.totalmem() / 1024 / 1024 / 1024)} GB`,
        freeMemory: `${Math.round(os.freemem() / 1024 / 1024 / 1024)} GB`,
        homeDirectory: os.homedir(),
        currentFileName: path.basename(__filename),
        currentFolderName: path.basename(__dirname)
    });
});
app.post("/student", (req, res) => {
    const { name, age, course } = req.body;
    if (!name || !age || !course || age <= 15) {
        return res.json({
            success: false,
            message: "Invalid Data"
        });
    }
    fs.readFile(studentsPath, "utf-8", (err, data) => {
        let students = JSON.parse(data);
        const student = {
            id: students.length + 1,
            name,
            age,
            course
        };
        students.push(student);
        fs.writeFile(studentsPath, JSON.stringify(students, null, 2), (err) => {
            if (err) {
                return res.json({
                    success: false,
                    message: "Error Saving Student"
                });
            }
            res.json({
                success: true,
                message: "Student Registered"
            });
        });
    });
});
app.get("/students", (req, res) => {
    fs.readFile(studentsPath, "utf-8", (err, data) => {
        if (err) {
            return res.json({
                message: "Error Reading File"
            });
        }
        const students = JSON.parse(data);
        res.json(students);
    });
});
app.get("/search", (req, res) => {
    const { course } = req.query;
    if (!course) {
    return res.json({
        message: "Course query parameter is required"
    });
}
    fs.readFile(studentsPath, "utf-8", (err, data) => {
        if (err) {
            return res.json({
                message: "Error Reading File"
            });
        }
        const students = JSON.parse(data);
        const result = students.filter((student) => {
            return student.course.toLowerCase() === course.toLowerCase();
        });
        res.json(result);
    });
});
app.get("/filter", (req, res) => {
    const { minAge } = req.query;
    fs.readFile(studentsPath, "utf-8", (err, data) => {
        if (err) {
            return res.json({
                message: "Error Reading File"
            });
        }
        const students = JSON.parse(data);
        const result = students.filter((student) => {
            return student.age >= Number(minAge);
        });
        res.json(result);
    });
});
app.get("/report", (req, res) => {
    fs.readFile(studentsPath, "utf-8", (err, data) => {
        if (err) {
            return res.json({
                message: "Error Reading File"
            });
        }
        const students = JSON.parse(data);
        const totalStudents = students.length;
        let totalAge = 0;
        students.forEach((student) => {
            totalAge += student.age;
        });
        const averageAge = totalStudents === 0 ? 0 : totalAge / totalStudents;
        const courses = [...new Set(students.map(student => student.course))];
        res.json({
            totalStudents,
            averageAge,
            courses
        });
    });
});
app.listen(3000, () => {
    console.log("Server is running on port 3000");
});