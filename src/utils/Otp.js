import bcrypt from "bcryptjs"
import crypto from "crypto"

export const Generate_otp = () => {
    return crypto.randomInt(10000, 99999).toString()
}

const otp = Generate_otp()

export const hash_otp = (otp) => {
    return await bcrypt.ceatehash("sha256").update(otp).digest("hex")
} 