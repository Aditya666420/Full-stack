import { useAuth0 } from '@auth0/auth0-react';
import { useState, useEffect } from 'react';
import { SpinnerLoading } from '../Utils/SpinnerLoading';
import { get } from 'http';
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { Link } from 'react-router-dom';
import PaymentInfoRequest from '../Model/PaymentInfoRequest';

export const PaymentPage = () => {

    const { isAuthenticated, getAccessTokenSilently } = useAuth0();
    const [httpError, setHttpError] = useState(false);
    const [submitDisabled, setSubmitDisabled] = useState(false);
    const [fees, setFees] = useState(0);
    const [isLoadingFees, setIsLoadingFees] = useState(false);
    const { getIdTokenClaims } = useAuth0();
    useEffect(() => {
        const fetchUserFees = async () => {
            if (isAuthenticated) {
                const claims = await getIdTokenClaims();
                console.log('ID Token claims:', claims);
                const userEmail = claims?.email;
                console.log('User email:', userEmail);
                // const accessToken = await getAccessTokenSilently();
                const url: string = `${process.env.REACT_APP_API_URL}/payments/search/findByUserEmail?userEmail=${userEmail}`;

                const requestOptions = {
                    method: 'GET',
                    headers: {
                        // Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    }
                };

                const feesResponse = await fetch(url, requestOptions);
                if (!feesResponse.ok) {
                    throw new Error('Something went wrong!');
                }
                const feesResponseJson = await feesResponse.json();
                setFees(feesResponseJson.amount);
                setIsLoadingFees(false);
            }
        };
        fetchUserFees().catch((error: any) => {
            setIsLoadingFees(false);
            setHttpError(error.message);
        });
    }, [isAuthenticated]);

    const elements = useElements();
    const stripe = useStripe();

    async function checkout() {
        if (!stripe || !elements || !elements.getElement(CardElement)) {
            return;
        }
        setSubmitDisabled(true);
        const claims = await getIdTokenClaims();
        console.log('ID Token claims:', claims);
        const userEmail = claims?.email;

        let paymentInfo = new PaymentInfoRequest(Math.round(fees * 100), 'usd', userEmail);
        const url = `${process.env.REACT_APP_API_URL}/payment/secure/payment-intent`;
        const accessToken = await getAccessTokenSilently();
        const requestOptions = {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(paymentInfo)
        };
        const paymentIntentResponse = await fetch(url, requestOptions);
        if (!paymentIntentResponse.ok) {
            setHttpError(true);
            setSubmitDisabled(false);
            throw new Error('Something went wrong!');
        }
        const paymentIntentResponseJson = await paymentIntentResponse.json();

        stripe.confirmCardPayment(paymentIntentResponseJson.client_secret, {
            payment_method: {
                card: elements.getElement(CardElement)!,
                billing_details: {
                    email: userEmail
                }
            }
        }, { handleActions: false }
        ).then(async function (result: any) {
            if (result.error) {
                setHttpError(true);
                setSubmitDisabled(false);
                throw new Error('Something went wrong!');
            }
            else {
                const url = `${process.env.REACT_APP_API_URL}/payment/secure/payment-complete`;

                const accessToken = await getAccessTokenSilently();
                const requestOptions = {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ paymentIntentId: result.paymentIntent.id })
                };
                const stripeResponse = await fetch(url, requestOptions);
                if (!stripeResponse.ok) {
                    setHttpError(true);
                    setSubmitDisabled(false);
                    throw new Error('Something went wrong!');
                }
                setFees(0);
                setSubmitDisabled(false);
            }
        });
        setHttpError(false);

    }






    if (isLoadingFees) {
        return <SpinnerLoading />;
    }
    if (httpError) {
        return (
            <div className='container m-5'>
                <p>{httpError}</p>
            </div>
        );
    }

    return (
        <div className='container mt-5'>
            {fees > 0 && <div className='card mt-3'>
                <h5 className='card-header'>Fees Pending : <span className='text-danger'>${fees.toFixed(2)}</span></h5>
                <div className='card-body'>
                    <h5 className='card-title mb-3'>Credit Card</h5>
                    <CardElement id='card-element' />
                    <button disabled={submitDisabled} type='button' className='btn btn-md main-color text-white mt-3' onClick={checkout}>
                        Pay Fees
                    </button>
                </div>
            </div>

            }
            {fees === 0 && <div className='container mt-3'>
                <h5>You have no pending fees to pay.</h5>
                <Link type='button' className='btn main-color text-white mt-3' to={'/search'}>
                    Explore top books now!
                </Link>
            </div>
            }
            {submitDisabled && <SpinnerLoading />}
        </div>


    );
}