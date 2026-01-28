package com.backend.lib.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;

import com.backend.lib.entity.Payment;

@RepositoryRestResource
public interface PaymentRepo extends JpaRepository<Payment,Long>{
	
	Payment findByUserEmail(String userEmail);

}
