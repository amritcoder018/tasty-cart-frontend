const CART_API_URL_PORT = "3003";
const MENU_API_URL_PORT = "3000";

const HOST_IP="localhost";
export async function getRecipes() {
  try {
    const response = await axios.get(`http://${HOST_IP}:${MENU_API_URL_PORT}/recipe`);
    return response.data;
  } catch (error) {
    return error;
  }
}
 export async function changeFavStatus(id, isFav) {
  try {
    const response = await axios.patch(`http://${HOST_IP}:${MENU_API_URL_PORT}/recipe/${id}`
      , { isFav: isFav, favTimestamp: Date.now() });
      return true;
  } catch (error) {
    return false;
  }
}

export async function addToCart(recipes,quantity, id) {
  const item = Array.from(recipes).find(recepie => recepie.id === Number(id));
  item.addon.forEach(eachAddon =>
    eachAddon.qty = 0);
  return addToCart2(id,item.title,item.isVeg,item.mrp_price,item.discount,item.addon,quantity,item.img_src);
}
export async function addToCart2(id,title,isVeg,mrp_price,discount,addons,quantity,img_src)
{
  try{
 const requestObj = {
      itemId: id,
      itemName: title,
      isVeg: isVeg,
      price: mrp_price,
      discount: discount,
      addons: addons,
      qty: Number(quantity),
      img_src: img_src
    };

    console.log(requestObj);
    const response = await axios.post(
      `http://${HOST_IP}:${CART_API_URL_PORT}/cart`,
      requestObj
    );
    return true;
  } catch (error) {
    return false;
  }
}
export async function removeFavRecipe(id) {
  try {
    const response = await axios.patch(`http://${HOST_IP}:${MENU_API_URL_PORT}/recipe/${id}`,{isFav:false});
  }catch(error){
    console.log(error);
  }
}

export async function getRecipeById(id){
  try{
   const res= await axios.get(`http://${HOST_IP}:${MENU_API_URL_PORT}/recipe/${id}`);
   return res.data;
  }
  catch(error)
  {
    return error;
  }
}

export async function getAllCartItems(){
  try{
  const res=await axios.get("http://localhost:3003/cart");
  return res.data;
  }
  catch(error){
    console.log(error);
  }
}
export default getRecipes;
