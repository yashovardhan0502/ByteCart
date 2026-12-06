import Stripe from 'stripe';
import dotenv from 'dotenv';
dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * Creates a Stripe PaymentIntent for a given order.
 * @param {Object} order - The order document.
 * @returns {Promise<Object>} PaymentIntent object with client_secret.
 */
export async function createStripePaymentIntent(order) {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not configured on the server');
  }

  // Stripe amounts are represented in cents for USD
  const amount = Math.round(order.totalPrice * 100);

  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: 'usd',
    metadata: {
      orderId: order._id.toString(),
      userId: order.user.toString(),
    },
    automatic_payment_methods: {
      enabled: true,
    },
  });

  return paymentIntent;
}

/**
 * Checks if a Stripe transaction is new by comparing the PaymentIntent ID with existing orders.
 * @param {Mongoose.Model} orderModel - The Mongoose model for orders.
 * @param {string} paymentIntentId - The Stripe PaymentIntent ID.
 * @returns {Promise<boolean>} True if new transaction, false if already recorded.
 */
export async function checkIfNewTransaction(orderModel, paymentIntentId) {
  try {
    const orders = await orderModel.find({
      'paymentResult.id': paymentIntentId,
    });
    return orders.length === 0;
  } catch (err) {
    console.error('Error checking transaction existence:', err);
    throw err;
  }
}

/**
 * Verifies a Stripe payment by retrieving the PaymentIntent from Stripe.
 * @param {string} paymentIntentId - The Stripe PaymentIntent ID.
 * @returns {Promise<Object>} { verified: boolean, value: string, paymentIntent: Object }
 */
export async function verifyStripePayment(paymentIntentId) {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not configured on the server');
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

  if (!paymentIntent) {
    throw new Error('Payment Intent not found');
  }

  const verified = paymentIntent.status === 'succeeded';
  const value = (paymentIntent.amount_received / 100).toFixed(2);

  return {
    verified,
    value,
    paymentIntent,
  };
}

export default stripe;
