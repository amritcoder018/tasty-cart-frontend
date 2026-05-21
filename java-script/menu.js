import {getRecipes} from './APICall.js';
import {renderCards,shiftComponentOnNavBarResize,urlParamFilter} from './MenuRender.js';
import { addAllEventListeners } from './MenuEventListeners.js';

/*==============
====INIT FUNCTION====
--API calls to get initial data for rendering all cards.
*/
(async function initialLoading() {
    shiftComponentOnNavBarResize();
     const recipes = await getRecipes();
     renderCards(recipes);
     addAllEventListeners(recipes);
     urlParamFilter();
})();


