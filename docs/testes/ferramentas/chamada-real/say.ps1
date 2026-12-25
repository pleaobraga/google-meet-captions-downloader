param($out)
Add-Type -AssemblyName System.Speech
$f = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
function Speak($name, $voice, $build) { $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice($voice); $s.Rate = -1; $s.SetOutputToWaveFile("$out\$name.wav", $f); $p = New-Object System.Speech.Synthesis.PromptBuilder; & $build $p; $s.Speak($p); $s.Dispose() }
$sec = { param($p,$n) for ($i=0; $i -lt $n; $i++) { $p.AppendBreak([TimeSpan]::FromSeconds(1)) } }
Speak 'speaker' 'Microsoft David Desktop' { param($p)
  & $sec $p 3
  $p.AppendText('Good morning everyone. Yesterday I finished the registration page. Today I will review the contract with the customer.'); & $sec $p 3
  $long = @('I think that we need to review the contract before signing because the penalty is very high.','I think that the budget of forty thousand dollars is enough for the first phase.','I think that the design team should present the new prototype on Thursday.','I think that the mobile application needs more testing before the release.','I think that our support team is receiving too many questions about passwords.','I think that the database migration should happen during the weekend.','I think that the marketing campaign can start in the second week of January.','I think that we should hire one more engineer for the payments project.','I think that the monthly report must include the number of active customers.','I think that the office in Lisbon will open before the summer.','I think that the training for new employees was a great success.','I think that we can finish everything by the end of March.')
  $p.AppendText(($long -join ' ')); & $sec $p 35
  $p.AppendText('I am back after a long silence. The next topic is the security audit. The auditors will arrive on Monday morning.'); & $sec $p 4
  $p.AppendText('Please send me your questions before Friday. Thank you very much.'); & $sec $p 3
}
Speak 'observer' 'Microsoft Zira Desktop' { param($p) & $sec $p 6; $p.AppendText('Hello, this is my own voice. I agree with the plan for the contract.'); & $sec $p 60 }
Speak 'after' 'Microsoft David Desktop' { param($p)
  & $sec $p 1
  $w = @('apple','banana','cherry','dragon','elephant','forest','guitar','hospital','island','jungle','kitchen','lemon','mountain','notebook','ocean','piano','queen','river','sunflower','tiger')
  foreach ($x in $w) { $p.AppendText("The next word on the list is $x."); $p.AppendBreak([TimeSpan]::FromMilliseconds(1600)) }
}
