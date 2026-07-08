'use server'
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/dbConnect";
import { revalidatePath } from "next/cache";

export const postUser = async (payload) => {
    // check user
    const isExist = await dbConnect('users').findOne({ email: payload.email });
    if (isExist) return { message: "User already exist" };
    const hashPassword = await bcrypt.hash(payload.password, 10);
    const newPayload = {
        ...payload,
        password: hashPassword,
        date: new Date().toISOString(),
        role: 'user'
    }
    console.log(newPayload);
    const result = await dbConnect('users').insertOne(newPayload);
    if(result.acknowledged){
        return { 
            success: true,
            message: `User created successfully with ${result.insertedId.toString()}`};
    }else{
        return { 
            success: false,
            message: `User not created`}; 
    }
}