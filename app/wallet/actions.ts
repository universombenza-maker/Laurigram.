"use server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function signedIn(){
 const db=await createClient();
 const {data:{user}}=await db.auth.getUser();
 if(!user) redirect("/");
 return db;
}
export async function requestCreditPurchase(formData:FormData){
 const db=await signedIn();
 const packageId=String(formData.get("package_id")||"");
 if(!/^[0-9a-f-]{36}$/i.test(packageId)) redirect("/wallet?error=Pacote+inválido");
 const {error}=await db.rpc("laurigram_request_credit_purchase",{p_package_id:packageId});
 if(error) redirect("/wallet?error="+encodeURIComponent(error.message));
 revalidatePath("/wallet");revalidatePath("/dashboard");
 redirect("/wallet?success=Pedido+de+créditos+criado");
}
export async function submitCreditPayment(formData:FormData){
 const db=await signedIn();
 const id=String(formData.get("request_id")||"");
 const reference=String(formData.get("payment_reference")||"").trim();
 if(!/^[0-9a-f-]{36}$/i.test(id)||reference.length<4||reference.length>120) redirect("/wallet?error=Indica+uma+referência+de+pagamento+válida");
 const {error}=await db.rpc("laurigram_submit_credit_payment",{p_request_id:id,p_reference:reference,p_proof_url:null});
 if(error) redirect("/wallet?error="+encodeURIComponent(error.message));
 revalidatePath("/wallet");revalidatePath("/dashboard");
 redirect("/wallet?success=Comprovativo+submetido+para+confirmação");
}
export async function requestWithdrawal(formData:FormData){
 const db=await signedIn();
 const amount=Number(formData.get("amount_kz"));
 const phone=String(formData.get("phone")||"").trim();
 const name=String(formData.get("account_name")||"").trim();
 if(!Number.isSafeInteger(amount)||amount<1000||phone.length<9||phone.length>30||name.length<2||name.length>100) redirect("/wallet?error=Confere+o+valor+e+os+dados+de+levantamento");
 const {error}=await db.rpc("laurigram_request_withdrawal",{p_amount_kz:amount,p_phone:phone,p_account_name:name});
 if(error) redirect("/wallet?error="+encodeURIComponent(error.message));
 revalidatePath("/wallet");revalidatePath("/dashboard");
 redirect("/wallet?success=Pedido+de+levantamento+enviado");
}

export async function requestBlueVerification(){
 const db=await signedIn();
 const {error}=await db.rpc("laurigram_request_verification");
 if(error) redirect("/wallet?error="+encodeURIComponent(error.message));
 revalidatePath("/wallet");revalidatePath("/dashboard");revalidatePath("/profile");
 redirect("/wallet?success=Pedido+do+Selo+Azul+enviado+para+aprovação");
}
