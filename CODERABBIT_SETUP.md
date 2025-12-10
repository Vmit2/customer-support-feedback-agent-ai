# CodeRabbit Integration Setup

CodeRabbit is an AI-powered code review tool that automatically reviews pull requests and provides intelligent feedback.

## What is CodeRabbit?

CodeRabbit analyzes your pull requests and provides:
- Code quality suggestions
- Bug detection
- Best practice recommendations
- Security vulnerability identification
- Performance optimization tips
- Documentation improvements

## Setup Instructions

### Option 1: Automatic Setup (Recommended)

1. **Visit CodeRabbit Website**
   - Go to [https://coderabbit.ai](https://coderabbit.ai)
   - Click "Sign Up" or "Get Started"

2. **Connect GitHub Account**
   - Sign in with your GitHub account
   - Authorize CodeRabbit to access your repositories

3. **Select Repository**
   - Choose "customer-support-feedback-agent-ai" from the list
   - Click "Enable" or "Install"

4. **Configure Settings**
   - CodeRabbit will automatically detect the \`.coderabbit.yaml\` configuration
   - Review and adjust settings if needed

5. **Done!**
   - CodeRabbit will now automatically review all new pull requests

### Option 2: Manual Setup

If you prefer to set up manually or need custom configuration:

1. **Install CodeRabbit GitHub App**
   \`\`\`
   https://github.com/apps/coderabbitai
   \`\`\`

2. **Configure Repository Access**
   - Select "Only select repositories"
   - Choose "customer-support-feedback-agent-ai"
   - Click "Install"

3. **Verify Configuration**
   - Check that \`.coderabbit.yaml\` exists in the repository
   - Review configuration settings

## Configuration File

The repository includes a pre-configured \`.coderabbit.yaml\` file with optimized settings:

\`\`\`yaml
language: en-US
reviews:
  auto_review: true
  profile: chill
  request_changes_workflow: false
  high_level_summary: true
  review_status: true
\`\`\`

### Configuration Options

- **auto_review**: Automatically review all PRs
- **profile**: Review strictness (chill, assertive, or pythonic)
- **high_level_summary**: Provide summary of changes
- **path_instructions**: Custom instructions for specific file types

## Using CodeRabbit

### Creating a Pull Request

1. Create a new branch:
\`\`\`bash
git checkout -b feature/my-new-feature
\`\`\`

2. Make your changes and commit:
\`\`\`bash
git add .
git commit -m "Add new feature"
git push origin feature/my-new-feature
\`\`\`

3. Create a pull request on GitHub

4. CodeRabbit will automatically:
   - Analyze the changes
   - Post a review comment
   - Provide suggestions and feedback

### Interacting with CodeRabbit

**Request Re-review:**
Comment on the PR:
\`\`\`
@coderabbitai review
\`\`\`

**Ask Questions:**
\`\`\`
@coderabbitai explain this function
\`\`\`

**Request Changes:**
\`\`\`
@coderabbitai suggest improvements for performance
\`\`\`

**Ignore Suggestions:**
If you disagree with a suggestion, simply resolve the comment.

## Best Practices

1. **Review CodeRabbit Feedback**
   - Read all suggestions carefully
   - Consider the reasoning behind each suggestion
   - Implement relevant improvements

2. **Respond to Comments**
   - Reply to CodeRabbit comments
   - Explain your decisions if you disagree
   - Mark resolved issues

3. **Iterative Improvements**
   - Make changes based on feedback
   - Push updates to the PR
   - CodeRabbit will re-review automatically

4. **Learn from Feedback**
   - Use CodeRabbit suggestions to improve coding skills
   - Identify patterns in feedback
   - Apply learnings to future code

## Customizing Configuration

Edit \`.coderabbit.yaml\` to customize behavior:

### Change Review Profile
\`\`\`yaml
reviews:
  profile: assertive  # More strict reviews
\`\`\`

### Add Custom Instructions
\`\`\`yaml
reviews:
  path_instructions:
    - path: "app/api/**"
      instructions: |
        - Focus on API security
        - Check input validation
        - Verify error handling
\`\`\`

### Disable Specific Checks
\`\`\`yaml
reviews:
  tools:
    eslint:
      enabled: false
\`\`\`

## Troubleshooting

### CodeRabbit Not Reviewing PRs

1. **Check Installation**
   - Verify CodeRabbit is installed for the repository
   - Go to GitHub Settings → Integrations → CodeRabbit

2. **Check Configuration**
   - Ensure \`.coderabbit.yaml\` is in the repository root
   - Verify YAML syntax is correct

3. **Check PR Status**
   - Ensure PR is open (not draft)
   - Check if PR has changes to review

### CodeRabbit Comments Not Appearing

1. **Wait a Few Minutes**
   - CodeRabbit may take 1-2 minutes to analyze

2. **Check GitHub Permissions**
   - Verify CodeRabbit has write access
   - Check repository settings

3. **Trigger Manual Review**
   - Comment: \`@coderabbitai review\`

### Configuration Not Applied

1. **Verify File Location**
   - Must be in repository root
   - Must be named \`.coderabbit.yaml\` (with dot)

2. **Check YAML Syntax**
   - Use YAML validator
   - Check indentation

3. **Commit and Push**
   - Ensure configuration is committed
   - Push to remote repository

## Alternative: Manual Code Review Steps

If you prefer not to use CodeRabbit, follow these manual review steps:

1. **Code Quality**
   - Run ESLint: \`yarn lint\`
   - Check TypeScript: \`yarn type-check\`

2. **Testing**
   - Test all changed functionality
   - Verify no regressions

3. **Security**
   - Check for exposed secrets
   - Validate input sanitization
   - Review authentication/authorization

4. **Performance**
   - Check for unnecessary re-renders
   - Optimize database queries
   - Review API response times

5. **Documentation**
   - Update README if needed
   - Add code comments
   - Update API documentation

## Support

- **CodeRabbit Documentation**: [docs.coderabbit.ai](https://docs.coderabbit.ai)
- **GitHub Issues**: Report problems in the repository
- **CodeRabbit Support**: support@coderabbit.ai

## Summary

CodeRabbit integration is **optional but recommended**. It provides:
- ✅ Automated code reviews
- ✅ Best practice suggestions
- ✅ Bug detection
- ✅ Learning opportunities

Setup takes less than 5 minutes and significantly improves code quality.
