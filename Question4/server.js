const express=require("express");
const fs=require("fs");
const path=require("path");


const app=express();
const filePath=path.join(__dirname,"tasks.json");

app.use(express.json());

function readTasks(){
    if(!fs.existsSync(filePath)) fs.writeFileSync(filePath,"[]");
    const data=fs.readFileSync(filePath,"utf-8");
    return JSON.parse(data);
}

function writeTasks(tasks){
    fs.writeFileSync(filePath,JSON.stringify(tasks,null,2));
}

app.get("/tasks",(req,res)=>{
    const tasks=readTasks();
    res.json(tasks);
});

app.get("/tasks/filter",(req,res)=>{
    const {tag} =req.query;

    if(!tag) return res.status(400).json({message:"Tag query required"})

        const tasks=readTasks();
        const filtered=tasks.filter(task=>
            task.tag.toLowerCase().includes(tag.toLowerCase())
        )
        res.json(filtered);
})

app.post("/tasks",(req,res)=>{
    const {title,description,tag,priority,status}=req.body;

    if(!title || !description || !tag || !priority || !status){
        return res.status(400).json({message:"All fields are required"});
    }

    const tasks=readTasks();
    const newTask={
        id:Date.now(),
        title,
        description,
        tag,
        priority,
        status,
    };

    tasks.push(newTask);
    writeTasks(tasks);

    res.status(201).json(newTask);
})

app.put("/tasks/:id",(req,res)=>{
    const taskId=parseInt(req.params.id);
    const tasks=readTasks();
    const task=tasks.find(t=>t.id===taskId);

    if(!task) return res.status(404).json({message:"Task not found"});

    const {title,description,tag,priority,status}=req.body;

    if(title) task.title=title;
    if(description) task.description=description;
    if(tag) task.tag=tag;
    if(priority) task.priority=priority;
    if(status) task.status=status;

    writeTasks(tasks);
    res.json(task);
})

app.delete("/tasks/:id",(req,res)=>{
    const taskId=parseInt(req.params.id);
    let tasks=readTasks();

    const index=tasks.findIndex(t=>t.id===taskId);
    if(index===-1) return res.status(404).json({message:"Task not found"});

    const deleted=tasks.splice(index,1);
    writeTasks(tasks);
    res.json(deleted[0]);
})

app.use((req,res)=>{
    res.status(404).json({message:"404 Not Found"});
})

app.listen(8080,()=>{
    console.log("Server is Running on 8080 Ports...")
})