import React, { useState } from 'react';
import {
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { Button, Alert, Spinner } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { usePayOrderMutation } from '../slices/ordersApiSlice';

const StripePaymentForm = ({ orderId, orderTotal, onPaymentSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [payOrder, { isLoading: isSavingPayment }] = usePayOrderMutation();

  const [errorMessage, setErrorMessage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js has not yet loaded.
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      });

      if (error) {
        setErrorMessage(error.message || 'Payment failed. Please try again.');
        setIsProcessing(false);
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Payment succeeded on Stripe, now update order in backend
        await payOrder({
          orderId,
          details: {
            id: paymentIntent.id,
            status: paymentIntent.status,
            update_time: new Date().toISOString(),
          },
        }).unwrap();

        toast.success('Payment Successful! Order has been marked as paid.');
        if (onPaymentSuccess) {
          onPaymentSuccess();
        }
      } else {
        setErrorMessage(`Unexpected payment status: ${paymentIntent?.status}`);
        setIsProcessing(false);
      }
    } catch (err) {
      console.error('Payment confirmation error:', err);
      const msg = err?.data?.message || err?.message || 'An error occurred during payment';
      setErrorMessage(msg);
      toast.error(msg);
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className='p-3 border rounded bg-light'>
      <h5 className='mb-3 font-weight-bold'>Pay with Card (Stripe)</h5>

      {errorMessage && (
        <Alert variant='danger' className='py-2'>
          {errorMessage}
        </Alert>
      )}

      <div className='mb-3'>
        <PaymentElement />
      </div>

      <Button
        disabled={isProcessing || isSavingPayment || !stripe || !elements}
        type='submit'
        variant='primary'
        className='w-100 py-2'
      >
        {isProcessing || isSavingPayment ? (
          <>
            <Spinner
              as='span'
              animation='border'
              size='sm'
              role='status'
              aria-hidden='true'
              className='me-2'
            />
            Processing ${orderTotal}...
          </>
        ) : (
          `Pay $${orderTotal}`
        )}
      </Button>
    </form>
  );
};

export default StripePaymentForm;
