import { postApi } from '../utils/api';
import { loadRazorpay } from '../utils/razorpay';

export interface CheckoutItem {
    itemType: 'course' | 'testSeries' | 'resource';
    itemId: string;
    description: string;
    coupon?: string | null;
    prefill?: { name?: string | null; email?: string | null; contact?: string | null };
}

interface PaymentOrder {
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
}

interface RazorpayResponse {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

interface RazorpayOptions {
    key: string;
    order_id: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    image: string;
    prefill: { name: string; email: string; contact: string };
    theme: { color: string };
    modal: { ondismiss: () => void };
    handler: (response: RazorpayResponse) => void;
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** The student has paid, so try again before reporting a problem. */
const confirmPayment = async (response: RazorpayResponse) => {
    for (let attempt = 1; ; attempt++) {
        try {
            await postApi('/api/payments/verify', {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature
            }, { withLogin: true });
            return;
        } catch (error) {
            console.error(`Payment confirmation attempt ${attempt} failed:`, error);
            if (attempt === 3) {
                throw new Error(`Your payment was received, but it is not confirmed yet. Please don't pay again. Refresh in a few minutes, or contact support with payment ID ${response.razorpay_payment_id}.`);
            }
            await wait(attempt * 1500);
        }
    }
};

/**
 * Take a payment. The server sets the price and gives access after checking the payment.
 *
 * Returns true once access is active and false when the student closes the payment window.
 * Throws an Error whose message can be shown to the student.
 */
export const payForItem = async ({ itemType, itemId, description, coupon, prefill }: CheckoutItem): Promise<boolean> => {
    const [order, isLoaded] = await Promise.all([
        postApi<PaymentOrder>('/api/payments/order', { itemType, itemId, coupon }, { withLogin: true }),
        loadRazorpay()
    ]);
    if (!isLoaded) throw new Error('The payment window could not load. Please check your internet connection.');

    return new Promise((resolve, reject) => {
        const Razorpay = (window as unknown as Window & { Razorpay: new (options: RazorpayOptions) => { open: () => void } }).Razorpay;
        const checkout = new Razorpay({
            key: order.keyId,
            order_id: order.orderId,
            amount: order.amount,
            currency: order.currency,
            name: 'Examinantt',
            description,
            image: `${window.location.origin}/logo.png`,
            prefill: {
                name: prefill?.name || 'Student',
                email: prefill?.email || '',
                contact: prefill?.contact || ''
            },
            theme: { color: '#2563eb' },
            modal: { ondismiss: () => resolve(false) },
            handler: (response: RazorpayResponse) => confirmPayment(response).then(() => resolve(true), reject)
        });
        checkout.open();
    });
};
