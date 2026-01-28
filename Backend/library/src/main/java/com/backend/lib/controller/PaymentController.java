package com.backend.lib.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.backend.lib.requestModel.PaymentInfoRequest;
import com.backend.lib.service.PaymentService;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;

@SuppressWarnings("unused")
@CrossOrigin("https://localhost:3000")
@RestController
@RequestMapping("/api/payment/secure")
public class PaymentController {
	
	
	@Autowired
	private PaymentService paymentService;
	
	@PostMapping("/payment-intent")
	public ResponseEntity<String> createPaymentIntent(@RequestBody PaymentInfoRequest req ) throws StripeException{
		PaymentIntent payment = paymentService.createPaymentIntent(req);
		String paymentStr = payment.toJson();
		return new ResponseEntity<>(paymentStr,HttpStatus.OK);
		
	}
	@PutMapping("/payment-complete")
	public ResponseEntity<String> stripePaymentComplete(@AuthenticationPrincipal Jwt jwt)  throws Exception{
		String userEmail = jwt.getClaim("email");
		if(userEmail==null) {
			throw new Exception("Email not found");
		}
		return paymentService.stripePayment(userEmail);
		
	}
	
	
	

}
