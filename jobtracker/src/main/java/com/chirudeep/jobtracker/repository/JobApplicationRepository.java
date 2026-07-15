package com.chirudeep.jobtracker.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.chirudeep.jobtracker.entity.JobApplication;

public interface JobApplicationRepository
        extends JpaRepository<JobApplication, Long> {

}