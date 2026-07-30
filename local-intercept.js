/* eslint-disable */
/**
 * Custom interceptors for the project.
 *
 * This project has a section in its package.json:
 *    "pwa-studio": {
 *        "targets": {
 *            "intercept": "./local-intercept.js"
 *        }
 *    }
 *
 * This instructs Buildpack to invoke this file during the intercept phase,
 * as the very last intercept to run.
 *
 * A project can intercept targets from any of its dependencies. In a project
 * with many customizations, this function would tap those targets and add
 * or modify functionality from its dependencies.
 */

const { Targetables } = require('@magento/pwa-buildpack');

function localIntercept(targets) {
    const targetables = Targetables.using(targets);

    // ── CMS / Home Page ──────────────────────────────────────────────────────
    // Appends product recommendations below the CMS page article content.
    const CMSPage = targetables.reactComponent(
        '@magento/venia-ui/lib/RootComponents/CMS/cms'
    );
    CMSPage.addImport(
        "{ VeniaProductRecommendations } from '@magento/venia-product-recommendations'"
    );
    CMSPage.addImport(
        "{ PageTypes } from '@magento/venia-product-recommendations'"
    );
    CMSPage.insertAfterJSX(
        'article',
        '<VeniaProductRecommendations pageType={PageTypes.CMS} />'
    );

    // ── Product Detail Page ───────────────────────────────────────────────────
    // Appends product recommendations below the product full detail section.
    const ProductPage = targetables.reactComponent(
        '@magento/venia-ui/lib/RootComponents/Product/product'
    );
    ProductPage.addImport(
        "{ VeniaProductRecommendations } from '@magento/venia-product-recommendations'"
    );
    ProductPage.addImport(
        "{ PageTypes } from '@magento/venia-product-recommendations'"
    );
    ProductPage.insertAfterJSX(
        'ProductFullDetail',
        '<VeniaProductRecommendations pageType={PageTypes.PRODUCT} />'
    );

    // ── Category Page ─────────────────────────────────────────────────────────
    // Appends product recommendations below the category product grid.
    const CategoryPage = targetables.reactComponent(
        '@magento/venia-ui/lib/RootComponents/Category/category'
    );
    CategoryPage.addImport(
        "{ VeniaProductRecommendations } from '@magento/venia-product-recommendations'"
    );
    CategoryPage.addImport(
        "{ PageTypes } from '@magento/venia-product-recommendations'"
    );
    CategoryPage.insertAfterJSX(
        'CategoryContent',
        '<VeniaProductRecommendations pageType={PageTypes.CATEGORY} />'
    );

    // ── Cart Page ─────────────────────────────────────────────────────────────
    // Appends product recommendations at the bottom of the cart page body.
    const CartPage = targetables.reactComponent(
        '@magento/venia-ui/lib/components/CartPage/cartPage'
    );
    CartPage.addImport(
        "{ VeniaProductRecommendations } from '@magento/venia-product-recommendations'"
    );
    CartPage.addImport(
        "{ PageTypes } from '@magento/venia-product-recommendations'"
    );
    CartPage.appendJSX(
        'div className={classes.body}',
        '<VeniaProductRecommendations pageType={PageTypes.CART} />'
    );
}

module.exports = localIntercept;
