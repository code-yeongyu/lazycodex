# Guard every workflow, including PR targets and matrix overrides. An unknown
# expression or reusable call needs review before it can choose a runner.
require "yaml"

hosted = %w[ubuntu-latest ubuntu-slim macos-latest windows-latest]
Dir.glob(".github/workflows/*.{yml,yaml}").each do |file|
  workflow = YAML.safe_load_file(file, aliases: true)
  workflow.fetch("jobs").each do |id, job|
    runner = job.fetch("runs-on")
    next if hosted.include?(runner)
    if File.basename(file) == "npm-publish.yml" && id == "prepare"
      # YAML 1.1 parses the unquoted key "on" as true.
      events = workflow["on"] || workflow[true]
      abort file unless events.keys.sort == %w[workflow_dispatch]
      abort file unless job["if"] == "github.repository == 'code-yeongyu/lazycodex' && (!inputs.expected_sha || inputs.expected_sha == github.sha)"
      abort file unless job["permissions"] == {"contents" => "read", "actions" => "read"}
      abort file unless runner == "${{ (inputs.hosted_fallback || github.run_attempt > 1) && 'ubuntu-latest' || 'instabox-medium' }}"
      next
    end
    abort "Unexpected runner in #{file} / #{id}"
  end
end
