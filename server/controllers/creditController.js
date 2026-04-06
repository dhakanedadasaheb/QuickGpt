import Stripe from 'stripe';
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

const plans = [{
        _id: "basic",
        name: "Basic",
        price: 10,
        credits: 100,
        features: ['100 text generations', '50 image generations', 'Standard support', 'Access to basic models']
    },
    {
        _id: "pro",
        name: "Pro",
        price: 20,
        credits: 500,
        features: ['500 text generations', '200 image generations', 'Priority support', 'Access to pro models', 'Faster response time']
    },
    {
        _id: "premium",
        name: "Premium",
        price: 30,
        credits: 1000,
        features: ['1000 text generations', '500 image generations', '24/7 VIP support', 'Access to premium models', 'Dedicated account manager']
    }
]

// GET PLANS
export const getPlans = async(req, res) => {
    try {
        res.json({ success: true, plans });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

// STRIPE
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// PURCHASE PLAN
export const purchasePlan = async(req, res) => {
    try {
        const { planId } = req.body;
        const userId = req.user._id;

        const plan = plans.find(p => p._id === planId);

        if (!plan) {
            return res.json({ success: false, message: "Invalid Plan" });
        }

        const transaction = await Transaction.create({
            userId: userId,
            planId: plan._id,
            amount: plan.price,
            credits: plan.credits,
            isPaid: false
        });

        const { origin } = req.headers;

        const session = await stripe.checkout.sessions.create({
            line_items: [{
                price_data: {
                    currency: 'usd',
                    unit_amount: plan.price * 100,
                    product_data: {
                        name: plan.name,
                    }
                },
                quantity: 1
            }],
            mode: 'payment',
            success_url: `${origin}/loading?transactionId=${transaction._id}`,
            cancel_url: `${origin}`,
            metadata: { transactionId: transaction._id.toString(), appId: "quickgpt" },
            expires_at: Math.floor(Date.now() / 1000) + (30 * 60)
        })

        res.json({ success: true, url: session.url });

    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

// VERIFY PAYMENT (REQUIRED FOR CREDIT UPDATE)
export const verifyPayment = async(req, res) => {
    try {
        const { transactionId } = req.body;

        const transaction = await Transaction.findById(transactionId);

        if (!transaction) {
            return res.json({ success: false });
        }

        if (transaction.isPaid) {
            return res.json({ success: true });
        }

        transaction.isPaid = true;
        await transaction.save();

        await User.findByIdAndUpdate(transaction.userId, {
            $inc: { credits: transaction.credits }
        });

        res.json({ success: true });

    } catch (error) {
        res.json({ success: false });
    }
}