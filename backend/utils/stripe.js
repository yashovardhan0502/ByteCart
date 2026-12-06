import Stripe from 'stripe';
import dotenv from 'dotenv';
dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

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
