import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import {PrismaClient} from "@prisma/client";
const app=express(),db=new PrismaClient(),port=process.env.PORT||5000,origins=(process.env.CLIENT_ORIGIN||"http://localhost:5173").split(",").map(x=>x.trim());
app.use(helmet());app.use(cors({origin:(o,cb)=>!o||origins.includes(o)?cb(null,true):cb(Error("Origin not allowed"))}));app.use(express.json({limit:"25kb"}));app.use("/api",rateLimit({windowMs:900000,limit:100}));
const clean=x=>typeof x==="string"?x.trim():"",emailOk=x=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
async function notify(subject,text){if(!process.env.SMTP_HOST||!process.env.SMTP_USER||!process.env.SMTP_PASS||!process.env.CONTACT_EMAIL)return;try{const mail=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_SECURE==="true",auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});await mail.sendMail({from:process.env.MAIL_FROM||process.env.SMTP_USER,to:process.env.CONTACT_EMAIL,subject,text});}catch(error){console.error("Email notification failed:",error.message);}}
function auth(req,res,next){try{req.user=jwt.verify((req.headers.authorization||"").replace(/^Bearer /,""),process.env.JWT_SECRET);if(req.user.role!=="admin")return res.status(403).json({error:"Administrator access required."});next();}catch{res.status(401).json({error:"Please sign in again."});}}
const adminLoginLimiter=rateLimit({windowMs:15*60*1000,limit:5,standardHeaders:true,legacyHeaders:false});
app.get("/api/health",(_q,res)=>res.json({status:"ok"}));
app.post("/api/bookings",async(req,res)=>{try{const name=clean(req.body.name),email=clean(req.body.email).toLowerCase(),tourId=clean(req.body.tourId),tourName=clean(req.body.tourName);if(name.length<2||!emailOk(email)||!tourId||!tourName)return res.status(400).json({error:"Enter name, valid email and tour."});const b=await db.booking.create({data:{name:name.slice(0,100),email,tourId,tourName:tourName.slice(0,160),phone:clean(req.body.phone).slice(0,40),date:clean(req.body.date).slice(0,30),guests:Math.max(1,Math.min(30,parseInt(req.body.guests,10)||1)),message:clean(req.body.message).slice(0,2000)}});await notify("New tour enquiry: "+tourName,"Booking "+b.id+"\n"+name+"\n"+email);res.status(201).json({ok:true,bookingId:b.id});}catch(e){console.error(e.message);res.status(500).json({error:"Could not save booking."});}});
app.post("/api/messages",async(req,res)=>{try{const name=clean(req.body.name),email=clean(req.body.email).toLowerCase(),message=clean(req.body.message);if(name.length<2||!emailOk(email)||message.length<5)return res.status(400).json({error:"Complete required fields."});const m=await db.message.create({data:{name:name.slice(0,100),email,phone:clean(req.body.phone).slice(0,40),message:message.slice(0,3000)}});await notify("New website message","From "+name+" <"+email+">\n"+message);res.status(201).json({ok:true,id:m.id});}catch(e){console.error(e.message);res.status(500).json({error:"Could not save message."});}});
app.post("/api/admin/login",adminLoginLimiter,async(req,res)=>{if(!process.env.ADMIN_PASSWORD_HASH||!process.env.JWT_SECRET)return res.status(503).json({error:"Admin login is not configured."});if(!await bcrypt.compare(clean(req.body.password),process.env.ADMIN_PASSWORD_HASH))return res.status(401).json({error:"Incorrect password."});res.json({token:jwt.sign({role:"admin"},process.env.JWT_SECRET,{expiresIn:"8h"})});});
app.get("/api/admin/bookings",auth,async(_q,res)=>{try{res.json({bookings:await db.booking.findMany({orderBy:{createdAt:"desc"},take:200})});}catch{res.status(500).json({error:"Could not load bookings."});}});
app.get("/api/admin/messages",auth,async(_q,res)=>{try{res.json({messages:await db.message.findMany({orderBy:{createdAt:"desc"},take:200})});}catch{res.status(500).json({error:"Could not load messages."});}});
app.patch("/api/admin/bookings/:id",auth,async(req,res)=>{const status=clean(req.body.status);if(!["New","Contacted","Confirmed","Cancelled","Completed"].includes(status))return res.status(400).json({error:"Invalid booking status."});try{const booking=await db.booking.update({where:{id:req.params.id},data:{status}});res.json({booking});}catch{res.status(404).json({error:"Booking not found."});}});
app.patch("/api/admin/messages/:id",auth,async(req,res)=>{try{const message=await db.message.update({where:{id:req.params.id},data:{isRead:Boolean(req.body.isRead)}});res.json({message});}catch{res.status(404).json({error:"Message not found."});}});

app.post("/api/payments/checkout",(_q,res)=>res.status(503).json({enabled:false,error:"Online payments are not configured. Contact the business to arrange payment."}));
app.listen(port,()=>console.log("Afghanistan Tours API running on "+port));