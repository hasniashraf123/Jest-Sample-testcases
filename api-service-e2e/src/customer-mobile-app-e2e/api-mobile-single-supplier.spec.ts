import setupAxiosInterceptors from '../config/axios-helper-utils';
import { AuthFixture } from '../../fixtures/auth-fixture';
import { ProductFixture } from '../../fixtures/product-fixture';
import { CartFixture } from '../../fixtures/cart-fixture';

let cartID = null;
let variantID = global.CadburyVID;
let optionID = null;
let shippingAddressID = null;
let orderID = null;
let supplierID = null;
let customerID = global.Customer3ID;

describe('Checkout Process', () => {
  const authFixture = new AuthFixture();
  const prodFixture = new ProductFixture();
  const cartFixture = new CartFixture();

  beforeAll(async () => {
    setupAxiosInterceptors(customerID);
  });

  it('should add product to the cart', async () => {
    const cartRes = await cartFixture.addProductToTheCart({
      variant_id: variantID,
      piece_quantity: 1,
      shrink_quantity: 0,
      case_quantity: 0,
    });

    cartID = cartRes.data.cart.id;
    expect(cartRes.status).toBe(200);
  });

  it('should get Supplier ID from Cart1', async () => {
    const supplierIDRes = await cartFixture.getSupplierID(cartID);
    supplierID = supplierIDRes.data.cart.supplier_id;
    expect(supplierIDRes.status).toBe(200);
  });

  it('should assign cash as payment provider to order', async () => {
    const providerRes = await cartFixture.assignPaymentProvider(cartID, {
      provider_id: 'manual',
    });
    expect(providerRes.status).toBe(200);
  });

  it('should get optionID', async () => {
    const optionIDRes = await cartFixture.getOptionID(supplierID);

    optionID = optionIDRes.data.fulfillment_providers.find((provider) => provider.name === 'Delivery').id;
    console.log('option id:', optionID);
    expect(optionIDRes.status).toBe(200);
  });

  it('should get shippingAddressID', async () => {
    const shippingAddressIDRes = await cartFixture.getShippingAddress();
    shippingAddressID = shippingAddressIDRes.data.customer.shipping_addresses[0].id;

    expect(shippingAddressIDRes.status).toBe(200);
  });

  it('should assign shipping method to order', async () => {
    const shippingMethodRes = await cartFixture.assignShippingMethod(cartID, {
      option_id: optionID,
      shipping_address_id: shippingAddressID,
    });
    expect(shippingMethodRes.status).toBe(200);
  });

  it('should checkout the product in the cart', async () => {
    const checkoutRes = await cartFixture.cartCheckout({
      carts: [
        {
          cart_id: cartID,
          preferred_delivery_date: '2030-05-19T20:02:50.400333',
          preferred_delivery_time_slot: '06:00-09:00',
        },
      ],
    });
    expect(checkoutRes.status).toBe(200);
    expect(checkoutRes.data[0].data.items[0].title).toBe('Cadbury Dairy Milk');
    orderID = checkoutRes.data[0].data.items[0].order_id;
  }, 10000);

  it('should get the detail of Order and verify its status', async () => {
    const orderDetailsRes = await cartFixture.checkOrderDetails(orderID);
    expect(orderDetailsRes.status).toBe(200);
    expect(orderDetailsRes.data.order.status).toBe('pending');
  });
});
