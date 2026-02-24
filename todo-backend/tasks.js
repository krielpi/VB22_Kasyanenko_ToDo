    const express = require("express");
    const router = express.Router();
    const db = require("./db.js"); 

    router.get("/", (req, res) => {
        db.all("SELECT * FROM tasks ORDER BY id DESC", (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    });

    router.post("/", (req, res) => {
    const { text, completed } = req.body;

    db.run(
        `INSERT INTO tasks (text, completed) VALUES (?, ?)`,
        [text, completed ? 1 : 0],
        function (err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: err.message });
            }

            res.json({status: "ok", message: "Задача добавлена", id: this.lastID});
        }
    );
    });

    router.patch("/:id", (req, res) => {
        // const { id } = req.params;
        // const { text, completed } = req.body;
        // db.run(
        //     "UPDATE tasks SET text=?, completed=? WHERE id=?",
        //     [text, completed ? 1 : 0, id],
        //     function(err) {
        //         if (err) return res.status(500).json({ error: err.message });
        //         res.json({ status: "updated" });
        //     }
        // );
        const id = Number(req.params.id);

        db.get("SELECT * FROM tasks WHERE id = ?", [id], (err, task) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: err.message });
            }

            if (!task) {
                return res.status(404).json({ error: "Задача не найдена" });
            }

            const newText = req.body.text !== undefined ? req.body.text : task.text;
            const newCompleted = req.body.completed !== undefined ? req.body.completed : task.completed;

            db.run(
            `UPDATE tasks SET text = ?, completed = ? WHERE id = ?`,
            [newText, newCompleted, id],

            function (errUpdate) {
            if (errUpdate) {
                console.error(errUpdate);
                return res.status(500).json({ error: errUpdate.message });
            }

            res.json({
                status: "ok",
                message: "Задача обновлена",
                task: {
                id,
                text: newText,
                completed: newCompleted === 1
                }
            });
    });
    });
});

    router.delete("/completed", (req, res) => {
        db.run("DELETE FROM tasks WHERE completed=1", function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ status: "ok", message: "Все выполненные задачи удалены" });
        });
    });

    router.delete("/:id", (req, res) => {
        const id = Number(req.params.id);
        db.run("DELETE FROM tasks WHERE id=?", [id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ status: "ok", message: "Задача удалена" });
        });
    });

    module.exports = router;
