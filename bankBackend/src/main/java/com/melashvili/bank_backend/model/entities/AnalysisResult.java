package com.melashvili.bank_backend.model.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "analysis_result")
public class AnalysisResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    /** Average of the model's predicted sustainable discretionary budget. */
    @Column(name = "recommended_discretionary", nullable = false)
    private double recommendedDiscretionary;

    /** What the user actually spent on discretionary items, on average. */
    @Column(name = "actual_discretionary", nullable = false)
    private double actualDiscretionary;

    @Column(name = "months_analysed", nullable = false)
    private int monthsAnalysed;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    public AnalysisResult(User user, double recommendedDiscretionary, double actualDiscretionary, int monthsAnalysed) {
        this.user = user;
        this.recommendedDiscretionary = recommendedDiscretionary;
        this.actualDiscretionary = actualDiscretionary;
        this.monthsAnalysed = monthsAnalysed;
    }
}
