export function levenshteinDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () =>
    Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(
          dp[i - 1][j],     // delete
          dp[i][j - 1],     // insert
          dp[i - 1][j - 1]  // replace
        );
      }
    }
  }

  return dp[a.length][b.length];
}
export function findMatches(input, items) {
  if (!input || !Array.isArray(items)) {
    return { error: null, matches: items };
  }

  const query = input.toLowerCase().trim();
  let results = [];

  for (const item of items) {
    const name = item.title.toLowerCase();
    const words = name.split(" ");

    // error against full string
    const fullError = levenshteinDistance(query, name);
    const fullEPer = (fullError * 100) / query.length;

    // error against each word (take smallest)
    const wordErrorPer = Math.min(
      ...words.map(word => (levenshteinDistance(query, word) * 100) / query.length)
    );

    // best possible error for this item
    const minError = Math.min(fullEPer, wordErrorPer);

    results.push({
      ...item,
      error: minError
    });
  }
  // find global minimum error
  const globalMinError = Math.min(...results.filter(r => r.error < 35).map(r => r.error));

  // filter only best matches
  const bestMatches = results.filter(r => r.error === globalMinError);

  return {
    error: globalMinError,
    matches: bestMatches
  };
}
export function predictValue(curInput, objList) {
  return objList.find(food => food.title.toLowerCase().slice(0, curInput.length) === curInput.toLowerCase());
}
export function filterRecipes(recipes,filterObj){
     return recipes
    .filter(recipe => {
      const sp = recipe.mrp_price * (100 - recipe.discount) / 100;
      return sp > filterObj.priceMin && sp < filterObj.priceMax;
    })
    .filter(receipe => receipe.discount >= filterObj.disc)
    .filter(recipe =>
      (filterObj.category.length === 0) ||
      (recipe.category.some(cat =>
        filterObj.category.includes(cat))))
    .filter(receipe =>
      ((filterObj.cuisine.length === 0) ||
        filterObj.cuisine.includes(receipe.cuisine)) ||
      (receipe.cuisine === "general"))
    .filter(recipe => (filterObj.tags.length === 0) ||
      (recipe.tags.some(tags => filterObj.tags.includes(tags))))
    .filter(recepie => {
      if (filterObj.isVeg !== "")
        return filterObj.isVeg === (recepie.isVeg ? "veg" : "non-veg");
      return true;
    })
    .sort((a, b) => {
      const firstPrice = a.mrp_price - (a.mrp_price * a.discount) / 100;
      const secondPrice = b.mrp_price - (b.mrp_price * b.discount) / 100;
      if (filterObj.sort === "")
        return 0;
      else if (filterObj.sort === "ascend")
        return firstPrice - secondPrice;
      else
        return secondPrice - firstPrice;
    });
}

export default findMatches;