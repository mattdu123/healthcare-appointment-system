import { Injectable } from '@nestjs/common';

interface EmailTemplateResult {
  subject: string;
  html: string;
}

@Injectable()
export class EmailTemplateService {
  private getBaseTemplate(title: string, contentHtml: string): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${title}</title>
          <style>
              body {
                  font-family: 'Inter', sans-serif;
                  margin: 0;
                  padding: 0;
                  background-color: #f4f7fa;
                  color: #333333;
              }
              .container {
                  max-width: 600px;
                  margin: 20px auto;
                  background-color: #ffffff;
                  border-radius: 8px;
                  overflow: hidden;
                  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
              }
              .header {
                  background-color: #4A4A4A; /* Professional dark gray */
                  color: #ffffff;
                  padding: 30px 25px;
                  text-align: center;
                  border-top-left-radius: 8px;
                  border-top-right-radius: 8px;
              }
              .header h1 {
                  margin: 0;
                  font-size: 28px;
                  font-weight: 600;
              }
              .content {
                  padding: 25px;
                  line-height: 1.6;
              }
              .content p {
                  margin-bottom: 15px;
                  font-size: 16px;
              }
              .button {
                  display: inline-block;
                  background-color: #007bff; /* Primary blue for actions */
                  color: #ffffff;
                  padding: 12px 25px;
                  text-decoration: none;
                  border-radius: 5px;
                  font-weight: 500;
                  font-size: 16px;
                  text-align: center;
                  transition: background-color 0.3s ease;
              }
              .button:hover {
                  background-color: #0056b3;
              }
              .footer {
                  background-color: #f0f0f0;
                  color: #777777;
                  padding: 20px 25px;
                  text-align: center;
                  font-size: 12px;
                  border-bottom-left-radius: 8px;
                  border-bottom-right-radius: 8px;
              }
              .footer a {
                  color: #007bff;
                  text-decoration: none;
              }
              .highlight {
                  font-weight: 600;
                  color: #4A4A4A;
              }
              .strong-text {
                  font-weight: 600;
              }

              /* Mobile responsiveness */
              @media only screen and (max-width: 600px) {
                  .container {
                      margin: 0;
                      border-radius: 0;
                      box-shadow: none;
                  }
                  .header {
                      padding: 20px 15px;
                  }
                  .header h1 {
                      font-size: 24px;
                  }
                  .content {
                      padding: 15px;
                  }
                  .content p {
                      font-size: 15px;
                  }
                  .button {
                      padding: 10px 20px;
                      font-size: 15px;
                      width: calc(100% - 30px); /* Adjust for padding */
                      box-sizing: border-box;
                  }
                  .footer {
                      padding: 15px;
                      font-size: 11px;
                  }
              }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>${title}</h1>
              </div>
              <div class="content">
                  ${contentHtml}
              </div>
              <div class="footer">
                  <p>&copy; ${new Date().getFullYear()} Your Company. All rights reserved.</p>
                  <p>
                      <a href="#">Privacy Policy</a> |
                      <a href="#">Terms of Service</a>
                  </p>
              </div>
          </div>
      </body>
      </html>
    `;
  }

  // --- Worker Notifications ---

  getProposalAcceptedTemplate(data: {
    workerName: string;
    projectName: string;
    clientName: string;
    projectLink: string;
  }): EmailTemplateResult {
    const subject = `Congratulations, ${data.workerName}! Your Proposal for ${data.projectName} Has Been Accepted!`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.workerName}</span>,</p>
      <p>We're thrilled to inform you that your proposal for the project "<span class="strong-text">${data.projectName}</span>" has been accepted by <span class="highlight">${data.clientName}</span>!</p>
      <p>This is a fantastic achievement, and we're excited for you to start working on this project.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.projectLink}" class="button">View Project Details</a>
      </p>
      <p>If you have any questions, please don't hesitate to reach out.</p>
      <p>Best regards,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getProposalRejectedTemplate(data: {
    workerName: string;
    projectName: string;
    clientName: string;
    projectLink: string;
  }): EmailTemplateResult {
    const subject = `Update: Your Proposal for ${data.projectName} has been Reviewed`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.workerName}</span>,</p>
      <p>Thank you for submitting your proposal for the project "<span class="strong-text">${data.projectName}</span>" by <span class="highlight">${data.clientName}</span>.</p>
      <p>After careful consideration, the client has decided to proceed with another proposal at this time. We understand this may be disappointing, but we truly appreciate your effort and interest in our marketplace.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.projectLink}" class="button">View Project</a>
      </p>
      <p>We encourage you to continue exploring other exciting opportunities available on the platform.</p>
      <p>Sincerely,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getProposalViewedTemplate(data: {
    workerName: string;
    projectName: string;
    clientName: string;
    proposalLink: string;
  }): EmailTemplateResult {
    const subject = `Good News, ${data.workerName}! Your Proposal for ${data.projectName} Has Been Viewed!`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.workerName}</span>,</p>
      <p>We wanted to let you know that your proposal for the project "<span class="strong-text">${data.projectName}</span>" was recently viewed by <span class="highlight">${data.clientName}</span>.</p>
      <p>This is a positive sign of interest! We'll keep you updated on any further developments.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.proposalLink}" class="button">Review Your Proposal</a>
      </p>
      <p>Best of luck!</p>
      <p>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getProjectUpdatedTemplate(data: {
    workerName: string;
    projectName: string;
    projectLink: string;
    updateDetails: string;
  }): EmailTemplateResult {
    const subject = `Important Update for Project: ${data.projectName}`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.workerName}</span>,</p>
      <p>There has been an important update regarding the project "<span class="strong-text">${data.projectName}</span>" you are working on.</p>
      <p><strong>Update Details:</strong></p>
      <p>${data.updateDetails}</p>
      <p>Please review these changes as soon as possible.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.projectLink}" class="button">View Project Updates</a>
      </p>
      <p>Thank you for your prompt attention to this matter.</p>
      <p>Sincerely,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getPaymentReceivedTemplate(data: {
    workerName: string;
    projectName: string;
    amount: string;
    transactionId: string;
    dashboardLink: string;
  }): EmailTemplateResult {
    const subject = `Payment Received for Project: ${data.projectName}!`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.workerName}</span>,</p>
      <p>Great news! A payment of <span class="strong-text">${data.amount}</span> has been successfully processed for your work on the project "<span class="strong-text">${data.projectName}</span>".</p>
      <p>Your transaction ID is: <span class="strong-text">${data.transactionId}</span>.</p>
      <p>You can view your updated balance and transaction history in your dashboard.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.dashboardLink}" class="button">Go to Dashboard</a>
      </p>
      <p>Keep up the great work!</p>
      <p>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getVerificationStatusChangedTemplate(data: {
    workerName: string;
    newStatus: string;
    reason?: string;
    dashboardLink: string;
  }): EmailTemplateResult {
    const subject = `Important: Your Verification Status Has Changed`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.workerName}</span>,</p>
      <p>We're writing to inform you that your account verification status has been updated to: <span class="strong-text">${data.newStatus}</span>.</p>
      ${data.reason ? `<p><strong>Reason:</strong> ${data.reason}</p>` : ''}
      <p>Please log in to your dashboard to review the details and take any necessary actions.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.dashboardLink}" class="button">View Dashboard</a>
      </p>
      <p>If you have any questions, please contact support.</p>
      <p>Sincerely,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getProjectInvitedTemplate(data: {
    workerName: string;
    projectName: string;
    requesterName: string;
    projectDescription: string;
    inviteLink: string;
  }): EmailTemplateResult {
    const subject = `You've Been Invited to a New Project: ${data.projectName}!`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.workerName}</span>,</p>
      <p><span class="highlight">${data.requesterName}</span> has invited you to work on a new project: "<span class="strong-text">${data.projectName}</span>".</p>
      <p><strong>Project Description:</strong></p>
      <p>${data.projectDescription}</p>
      <p>This looks like a great opportunity! Click the link below to view the full project details and respond to the invitation.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.inviteLink}" class="button">View Project Invitation</a>
      </p>
      <p>We hope you'll consider this exciting prospect!</p>
      <p>Best regards,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  // --- Requester Notifications ---

  getNewProposalTemplate(data: {
    requesterName: string;
    projectName: string;
    workerName: string;
    proposalLink: string;
  }): EmailTemplateResult {
    const subject = `New Proposal for Your Project: ${data.projectName}`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.requesterName}</span>,</p>
      <p>You've received a new proposal for your project "<span class="strong-text">${data.projectName}</span>" from <span class="highlight">${data.workerName}</span>!</p>
      <p>We recommend reviewing the proposal as soon as possible to find the perfect fit for your project.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.proposalLink}" class="button">View Proposal</a>
      </p>
      <p>We're here to help if you need any assistance.</p>
      <p>Sincerely,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getProposalWithdrawnTemplate(data: {
    requesterName: string;
    projectName: string;
    workerName: string;
    projectLink: string;
  }): EmailTemplateResult {
    const subject = `Update: Proposal Withdrawn for Project ${data.projectName}`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.requesterName}</span>,</p>
      <p>We'd like to inform you that <span class="highlight">${data.workerName}</span> has withdrawn their proposal for your project "<span class="strong-text">${data.projectName}</span>".</p>
      <p>You can still review other outstanding proposals or invite new workers to your project.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.projectLink}" class="button">View Project</a>
      </p>
      <p>If you have any questions, feel free to contact us.</p>
      <p>Best regards,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getWorkerMessageTemplate(data: {
    requesterName: string;
    workerName: string;
    projectName: string;
    messagePreview: string;
    conversationLink: string;
  }): EmailTemplateResult {
    const subject = `New Message from ${data.workerName} for Project: ${data.projectName}`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.requesterName}</span>,</p>
      <p>You have a new message from <span class="highlight">${data.workerName}</span> regarding your project "<span class="strong-text">${data.projectName}</span>".</p>
      <p><strong>Message Preview:</strong></p>
      <p>"${data.messagePreview}"</p>
      <p>Reply to them directly on the platform:</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.conversationLink}" class="button">View Conversation</a>
      </p>
      <p>Sincerely,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getProjectCompletedTemplate(data: {
    requesterName: string;
    projectName: string;
    workerName: string;
    reviewLink: string;
  }): EmailTemplateResult {
    const subject = `Project "${data.projectName}" is Complete! Please Review`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.requesterName}</span>,</p>
      <p>We're pleased to inform you that the project "<span class="strong-text">${data.projectName}</span>" with <span class="highlight">${data.workerName}</span> has been marked as complete!</p>
      <p>Please take a moment to review the final deliverables and provide your feedback. Your review is vital for both the worker and our community.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.reviewLink}" class="button">Leave a Review</a>
      </p>
      <p>Thank you for using our platform!</p>
      <p>Best regards,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getInvitationAcceptedTemplate(data: {
    requesterName: string;
    workerName: string;
    projectName: string;
    projectLink: string;
  }): EmailTemplateResult {
    const subject = `Great News! ${data.workerName} Accepted Your Invitation for ${data.projectName}`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.requesterName}</span>,</p>
      <p>We're excited to let you know that <span class="highlight">${data.workerName}</span> has accepted your invitation to work on the project "<span class="strong-text">${data.projectName}</span>"!</p>
      <p>You can now collaborate directly with them on the project page.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.projectLink}" class="button">Go to Project</a>
      </p>
      <p>We wish you a successful collaboration!</p>
      <p>Sincerely,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getInvitationDeclinedTemplate(data: {
    requesterName: string;
    workerName: string;
    projectName: string;
    reason?: string;
    projectLink: string;
  }): EmailTemplateResult {
    const subject = `Update: ${data.workerName} Declined Your Invitation for ${data.projectName}`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.requesterName}</span>,</p>
      <p>This is an update regarding your project "<span class="strong-text">${data.projectName}</span>". <span class="highlight">${data.workerName}</span> has unfortunately declined your invitation.</p>
      ${data.reason ? `<p><strong>Reason provided:</strong> ${data.reason}</p>` : ''}
      <p>You can still invite other workers or consider other proposals for your project.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.projectLink}" class="button">View Project</a>
      </p>
      <p>If you need further assistance, please reach out.</p>
      <p>Best regards,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  // --- System Notifications ---

  getMarketplaceNewsTemplate(data: {
    userName: string;
    newsTitle: string;
    newsContent: string;
    newsLink: string;
  }): EmailTemplateResult {
    const subject = `Exciting News from the Marketplace: ${data.newsTitle}`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.userName}</span>,</p>
      <p>Here's the latest news and updates from our marketplace!</p>
      <h2>${data.newsTitle}</h2>
      <p>${data.newsContent}</p>
      <p>Read the full story and learn more:</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.newsLink}" class="button">Read More</a>
      </p>
      <p>Stay tuned for more updates!</p>
      <p>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getSystemUpdateTemplate(data: {
    userName: string;
    updateTitle: string;
    updateDetails: string;
    learnMoreLink: string;
  }): EmailTemplateResult {
    const subject = `Important System Update: ${data.updateTitle}`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.userName}</span>,</p>
      <p>We're rolling out an important system update: <span class="strong-text">${data.updateTitle}</span>.</p>
      <p><strong>Details of the update:</strong></p>
      <p>${data.updateDetails}</p>
      <p>This update is designed to improve your experience and the overall performance of the platform.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.learnMoreLink}" class="button">Learn More About the Update</a>
      </p>
      <p>Thank you for your understanding and continued support.</p>
      <p>Sincerely,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getPaymentIssueTemplate(data: {
    userName: string;
    issueDetails: string;
    actionRequiredLink: string;
  }): EmailTemplateResult {
    const subject = `Urgent: Payment Issue on Your Account`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.userName}</span>,</p>
      <p>We've detected an issue with your recent payment activity. Please review the details below:</p>
      <p><strong>Issue:</strong> ${data.issueDetails}</p>
      <p>Immediate action is required to resolve this and ensure uninterrupted service.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.actionRequiredLink}" class="button">Resolve Issue Now</a>
      </p>
      <p>If you believe this is an error, please contact our support team immediately.</p>
      <p>Thank you for your cooperation.</p>
      <p>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }

  getAccountAlertTemplate(data: {
    userName: string;
    alertMessage: string;
    securityLink: string;
  }): EmailTemplateResult {
    const subject = `Security Alert: Your Account Has an Important Notification`;
    const contentHtml = `
      <p>Dear <span class="highlight">${data.userName}</span>,</p>
      <p>This is an important security alert regarding your account. We have detected:</p>
      <p><span class="strong-text">${data.alertMessage}</span></p>
      <p>Please review your account activity and security settings immediately.</p>
      <p style="text-align: center; margin-top: 30px; margin-bottom: 30px;">
          <a href="${data.securityLink}" class="button">Review Security Settings</a>
      </p>
      <p>If you did not authorize this activity or have concerns, please contact our support team.</p>
      <p>For your security,<br>The Platform Team</p>
    `;
    return { subject, html: this.getBaseTemplate(subject, contentHtml) };
  }
}
