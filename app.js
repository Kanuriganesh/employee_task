const express = require("express")
const path = require("path")
const dbpath = path.join(__dirname, "goodreads.db")
const { open } = require("sqlite")
const sqlite3 = require("sqlite3")
const app = express()
app.use(express.json())
let db = null;
const initilizingDBAndServer = async () => {
  try {
    db = await open({
      filename: dbpath,
      driver: sqlite3.Database
    })
    app.listen(3000, () => {
      console.log('this server is running at http://localhost:3000')
    })
  }
  catch (err) {
    console.log(`error due to ${err.message}`)
    process.exit(1)
  }
}
initilizingDBAndServer()

//1 add a new employee to the Database 
app.post("/employees", async (req, res) => {
  try {
    const employeeData = req.body;
    const { name, age, department } = employeeData
    console.log(employeeData)
    if (!name || !age || !department || typeof age !== "number") {
      res.status(400).send({ msg: "Invalid DataType", status: false })
    }
    let values = []
    values.push(name)
    values.push(age)
    values.push(department)
    const insertNewEmployee = `
           insert into 
           employees 
           (name,age,department)
           values (
              ? , ? , ?
           )
         `
    console.log(insertNewEmployee)
    const dbResponse = await db.run(insertNewEmployee, values)
    res.send({ msg: `emp added ${dbResponse.lastId}`, status: true })
  }
  catch (err) {
    console.log(err.message)
  }
})

//2 getting all employee Details 
app.get("/employees", async (req, res) => {
  try {
    const gettingAllEmpDetails = `
           select 
           * 
           from 
           employees 
         `
    const dbResponse = await db.all(gettingAllEmpDetails)
    res.send({ msg: dbResponse, status: true })
  }
  catch (err) {
    res.send({ msg: "query fails", status: false })
  }
})

//3 get a specific employee Details 
app.get("/employees/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log(id)
    if (!id) {
      res.status(400).send({ msg: "Data Invalid", status: false })
    }
    const gettingTheSpecificEmp = `
            select 
            * 
            from 
            employees 
            where 
            id =?
         `
    const dbResponse = await db.get(gettingTheSpecificEmp, [id])  
    if(dbResponse.length === 0 || !employee){
        return res.status(404).send({ message: "Employee not found", status: false });
    }
    res.send({ msg: dbResponse, status: true })
  }
  catch (err) {
    res.send({ msg: "query fails", status: false })
  }
})

//4 update the employees partiall 
app.put("/employees/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userData = req.body;
    const { name, age, department } = userData;
    if (!id) {
      return res.send({ msg: "specific use id is not provided", status: false })
    }
    fields = []
    values = []
    if (name) {
      fields.push("name = ?")
      values.push(name)
    }
    if (age) {
      fields.push("age = ?")
      values.push(age)
    }
    if (department) {
      fields.push("department = ?")
      values.push(department)
    }
    //console.log(fields.join(", "))  
    values.push(id)
    const updateDataForAnEmp = `
            update 
            employees 
            set  
            ${fields.join(", ")}  
            where 
            id = ?
          `
    //console.log(updateDataForAnEmp) 
    const dbResponse = await db.run(updateDataForAnEmp, values)
    if (dbResponse.changes === 0) {
      return res.status(404).send({ msg: "Employee not found", status: false });
    }
    res.send({ msg: "updated Sucessfully", status: true })
  }
  catch (err) {
    return res.send({ msg: "invalid user Datatype", status: false })
  }
})

//5 delete the specific emp from the dataBase 
app.delete("/employees/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log(id, typeof id)
    if (!id || isNaN(id)) {
      return res.status(400).send({ msg: "invalid id", status: false })
    }
    const deletTheEmployee = `
           delete 
           from 
           employees 
           where 
           id =?
        `
    const dbResponse = await db.run(deletTheEmployee, [id])
    if (dbResponse.changes === 0) {
      return res.status(404).send({ msg: "Employee not found", status: false });
    }
    res.send({ msg: `delete successfully ${id}}`, status: true })
  }
  catch (err) {
    return res.status(500).send({ msg: "error", status: false })
  }
})


//6 adding a task to an employee 
app.post("/tasks", async (req, res) => {
  try {
    const tasksDetails = req.body;
    const { title, description, status, employee_id } = tasksDetails;
    //console.log(title,description,status,employee_id) 
    if (!title || !description || !status || !employee_id) {
      return res.status(400).send({ msg: "data invalid", status: false })
    }
    const empId = Number(employee_id);
    if (isNaN(empId)) {
      return res.status(400).send({ msg: "employee_id must be a number", status: false });
    }
    const insertTaskQuery = `
       insert into 
       tasks 
       (title,description,status,employee_id) 
       values (?,?,?,?)
     `
    console.log(insertTaskQuery)
    const dbResponse = await db.run(insertTaskQuery, [title, description, status, employee_id])
    if (dbResponse.lastID === 0) {
      return res.status(500).send({ msg: "unable to add the user", status: false })
    }
    res.send({ msg: `tasks added successfully ${dbResponse.lastID}`, status: true })
  }
  catch (err) {
    return res.status(500).send({ msg: "server Error", status: false })
  }
})

//7 get a single specific task 
app.get("/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const taskId = Number(id)
    if (taskId <= 0 || isNaN(taskId)) {
      return res.status(400).send({ msg: "task_id should be a number", status: false });
    }
    const gettingTaskQuery = `
           select 
           * 
           from 
           tasks 
           where 
           id = ?   
            ORDER BY id ASC;
        
        `
    const dbResponse = await db.get(gettingTaskQuery, [taskId])
    res.send({ msg: dbResponse, status: true })
  }
  catch (err) {
    return res.status(500).send({ msg: "server Error", status: false })
  }
})

//8 get all the taks from the dataBase 
app.get("/tasks", async (req, res) => {
  try {
    const gettAllTasksQuery = `
           select 
           * 
           from 
           tasks  
            ORDER BY id ASC;
        `
    const dbResponse = await db.all(gettAllTasksQuery)
    if (!dbResponse || dbResponse.length === 0) {
      return res.status(404).send({ msg: "No tasks found", status: false });
    }
    res.send({ msg: dbResponse, status: true })
  }
  catch (err) {
    return res.status(500).send({ msg: 'Server Error', status: false })
  }
})

//9 update a specific id of a task 
app.put("/tasks/:id", async (req, res) => {
  try {
    const taskId = Number(req.params.id)
    if (taskId <= 0 || isNaN(taskId)) {
      console.log("1st block")
      return res.status(400).send({ msg: "invalid Data", status: false })
    }
    const tasksData = req.body;
    const { title, description, status, employee_id } = tasksData
    const fields = []
    const values = []
    if (title) {
      fields.push('title = ?')
      values.push(title)
    }
    if (description) {
      fields.push('description = ?')
      values.push(description)
    }
    if (status) {
      if ((!['pending', 'done', 'in-progress'].includes(status.toLowerCase().trim()))) {
        console.log("2nd block")
        return res.status(400).send({ msg: "invalid Data", status: false })
      }
      fields.push('status = ?')
      values.push(status)
    }
    if (employee_id) {
      const empId = Number(employee_id);
      if (isNaN(empId)) {
        return res.status(400).send({ msg: "Invalid employee_id", status: false });
      }
      fields.push('employee_id = ?')
      values.push(employee_id)
    }
    if (fields.length === 0) {
      return res.status(400).send({ msg: "No fields provided to update", status: false });
    }
    values.push(taskId)
    const updateTheTasksData = `
        update 
        tasks   
        set 
        ${fields.join(", ")} 
        where 
        id = ?
      `
    console.log(updateTheTasksData)
    const dbResponse = await db.run(updateTheTasksData, values)
    if (dbResponse.changes === 0) {
      return res.status(404).send({ msg: "Task not found", status: false })
    }
    res.send({ msg: "Task updated successfully", status: true });
    console.log(updateTheTasksData)
  }
  catch (err) {
    return res.status(500).send({ msg: "Server Error", status: false })
  }
})  

//10 deleting The speicific taks from the database 
app.delete("/tasks/:id", async(req,res)=>{
    try{
       const taskId = Number(req.params.id)
       console.log('block 0')
       if(taskId <=0 || isNaN(taskId)){  
          console.log("block 1")
          return res.status(400).send({msg:'Invalid task id',status:false})
       }  
       const deletionOfTask = `
          delete 
          from 
          tasks 
          where
          id = ?
       ` 
       const dbResponse = await db.run(deletionOfTask,[taskId])
       if(dbResponse.changes === 0){
         return res.status(404).send({msg:"No rows are been founded", status:false})
       } 
       res.send({msg:"deleted successfully",status:true})
    } 
    catch(err){
        return res.status(500).send({msg:'server Error', status:false})
    }
})  

//11 get the tasks for an specific employee  /employees/:id/tasks   

app.get("/employees/:id/tasks",async (req,res)=>{ 
     try{
           const {id} = req.params;  
           const empId = Number(id)  
           if(empId <=0 || NaN(empId)){
             return res.status(400).send({msg:"invalid data",status:false})
           }
           console.log(id)   
           const gettinTheSpecificTask = `
              select 
              * 
              from
              employees 
              Inner join 
              tasks 
              on 
              employees.id = tasks.employee_id 
              where 
              employees.id =?
           ` 
           const dbResponse = await db.all(gettinTheSpecificTask,[id])  
           if(dbResponse.length === 0){
            return  res.status(404).send({msg:"emp was not found",status:false})
           }
           res.send({msg:dbResponse,status:true})
     } 
     catch(err){
        return res.status(500).send({msg:"Server Error",status:false})    
     }
})    


app.get("/tasks/status/:status", async (req, res) => {
  try {
    // Step 1: get status from URL
    const { status } = req.params;

    // Step 2: validate input
    const validStatuses = ["pending", "in-progress", "done"];
    if (!validStatuses.includes(status)) {
      return res.status(400).send({ message: "Invalid status", status: false });
    }

    // Step 3: SQL query to get matching tasks
    const getTasksQuery = `
      SELECT * FROM tasks 
      WHERE status = ?;
    `;

    // Step 4: execute query
    const tasksList = await db.all(getTasksQuery, [status]);

    // Step 5: send response
    if (tasksList.length === 0) {
      return res.send({ message: "No tasks found for this status", status: false });
    }

    res.send({ status: true, count: tasksList.length, data: tasksList });

  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Something went wrong", status: false });
  }
});
