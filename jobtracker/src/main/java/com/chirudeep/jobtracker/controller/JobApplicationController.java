package com.chirudeep.jobtracker.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.chirudeep.jobtracker.entity.JobApplication;
import com.chirudeep.jobtracker.service.JobApplicationService;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "http://localhost:5173")
public class JobApplicationController {

    private final JobApplicationService service;

    public JobApplicationController(JobApplicationService service) {
        this.service = service;
    }

    @GetMapping
    public List<JobApplication> getAllJobs() {
        return service.getAllJobs();
    }

    @PostMapping
    public JobApplication addJob(
            @RequestBody JobApplication jobApplication) {
        return service.addJob(jobApplication);
    }

    @PutMapping("/{id}")
    public JobApplication updateJob(
            @PathVariable Long id,
            @RequestBody JobApplication jobApplication) {

        return service.updateJob(id, jobApplication);
    }

    @DeleteMapping("/{id}")
    public void deleteJob(@PathVariable Long id) {
        service.deleteJob(id);
    }
}