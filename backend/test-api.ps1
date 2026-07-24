$base = "http://localhost:4000"

function Test-Endpoint($name, $scriptBlock) {
    Write-Host "`n--- $name ---" -ForegroundColor Cyan
    try {
        $result = & $scriptBlock
        $result | ConvertTo-Json -Depth 6 -Compress | Write-Host
        Write-Host "OK" -ForegroundColor Green
    } catch {
        Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Test-Endpoint "health" { Invoke-RestMethod "$base/health" }

Test-Endpoint "chat" {
    $b = @{ messages = @(@{ role = "user"; content = "Say hi in 5 words." }) } | ConvertTo-Json -Depth 5
    Invoke-RestMethod -Uri "$base/ai/chat" -Method Post -Body $b -ContentType "application/json" -TimeoutSec 200
}

Test-Endpoint "remediate" {
    $b = @{
        subject = "Biology"; topic = "Cell Division"
        questionStem = "What phase does DNA replicate in?"
        studentChosenOption = "Metaphase"; correctOption = "S phase"
        masteryScore = 0.4
    } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/ai/remediate" -Method Post -Body $b -ContentType "application/json" -TimeoutSec 200
}

Test-Endpoint "mnemonic" {
    $b = @{ concept = "mitochondria"; subject = "Biology" } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/ai/mnemonic" -Method Post -Body $b -ContentType "application/json" -TimeoutSec 200
}

Test-Endpoint "explain" {
    $b = @{ text = "Mitochondria generate ATP through oxidative phosphorylation." } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/ai/explain" -Method Post -Body $b -ContentType "application/json" -TimeoutSec 200
}

Test-Endpoint "simplify" {
    $b = @{ text = "Mitochondria generate ATP through oxidative phosphorylation." } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/ai/simplify" -Method Post -Body $b -ContentType "application/json" -TimeoutSec 200
}

Test-Endpoint "summarize" {
    $b = @{ text = "Mitochondria generate ATP through oxidative phosphorylation." } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/ai/summarize" -Method Post -Body $b -ContentType "application/json" -TimeoutSec 200
}

Test-Endpoint "quiz-me" {
    $b = @{ text = "The mitochondria is the powerhouse of the cell." } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/ai/quiz-me" -Method Post -Body $b -ContentType "application/json" -TimeoutSec 200
}

Test-Endpoint "tutor capabilities" { Invoke-RestMethod "$base/ai/tutor/capabilities" }

Test-Endpoint "tutor message" {
    $b = @{ message = "Can you help me with algebra?" } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/ai/tutor/message" -Method Post -Body $b -ContentType "application/json" -TimeoutSec 200
}

Test-Endpoint "study-guides create+list+delete" {
    $b = @{ subject = "Chemistry"; topic = "Stoichiometry" } | ConvertTo-Json
    $guide = Invoke-RestMethod -Uri "$base/study-guides" -Method Post -Body $b -ContentType "application/json" -TimeoutSec 200
    $list = Invoke-RestMethod "$base/study-guides"
    Invoke-RestMethod -Uri "$base/study-guides/$($guide.id)" -Method Delete | Out-Null
    @{ created = $guide.id; totalBeforeDelete = $list.Count }
}

Write-Host "`nDone.`n" -ForegroundColor Cyan
