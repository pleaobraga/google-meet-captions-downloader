param($dir,$name,$voice,$rate)
Add-Type -AssemblyName System.Speech
$f = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice($voice); $s.Rate = [int]$rate; $s.SetOutputToWaveFile("$dir\$name.wav", $f); $s.Speak([IO.File]::ReadAllText("$dir\$name.txt")); $s.Dispose()
