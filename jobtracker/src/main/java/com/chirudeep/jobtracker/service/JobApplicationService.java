package com.chirudeep.jobtracker.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.chirudeep.jobtracker.entity.JobApplication;
import com.chirudeep.jobtracker.repository.JobApplicationRepository;

@Service
public class JobApplicationService {

    private final JobApplicationRepository repository;

    public JobApplicationService(JobApplicationRepository repository) {
        this.repository = repository;
    }

    public List<JobApplication> getAllJobs() {
        return repository.findAll();
    }

    public JobApplication addJob(JobApplication jobApplication) {
        return repository.save(jobApplication);
    }

    public JobApplication updateJob(Long id, JobApplication updatedJob) {

        JobApplication job = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        job.setCompanyName(updatedJob.getCompanyName());
        job.setJobRole(updatedJob.getJobRole());
        job.setStatus(updatedJob.getStatus());
        job.setAppliedDate(updatedJob.getAppliedDate());

        return repository.save(job);
    }

    public void deleteJob(Long id) {
        repository.deleteById(id);
    }
}